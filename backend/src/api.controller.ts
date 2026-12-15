import { Body, Controller, Delete, Get, HttpCode, Post, Put, Query, Req, UnauthorizedException, UseGuards, CanActivate, ExecutionContext, Injectable, BadRequestException, NotFoundException, Res } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { IsEmail, IsInt, IsNumber, IsOptional, IsString, Matches, Min, MinLength, MaxLength } from 'class-validator'
import { Type } from 'class-transformer'
import { Request, Response } from 'express'
import * as bcrypt from 'bcryptjs'
import * as jwt from 'jsonwebtoken'
import { createHash, randomBytes, randomInt, randomUUID } from 'node:crypto'
import { DbService } from './db.service'
import PDFDocument = require('pdfkit')
import nodemailer = require('nodemailer')

class RegistroDto { @IsString() @MinLength(2) @MaxLength(80) @Matches(/^[\p{L}][\p{L}\p{M} .'-]*$/u,{message:'El nombre contiene caracteres no permitidos'}) nombre!: string; @IsEmail() correo!: string; @IsString() @MinLength(8) password!: string }
class LoginDto { @IsEmail() correo!: string; @IsString() password!: string; @IsString() captchaId!: string; @IsString() captchaRespuesta!: string }
class ProductoDto { @IsOptional() @IsString() id?:string; @IsString() @MinLength(2) @MaxLength(80) @Matches(/^[\p{L}][\p{L}\p{M} .'-]*$/u,{message:'El nombre contiene caracteres no permitidos'}) nombre!: string; @IsOptional() @IsString() @MaxLength(1000) descripcion?: string; @IsOptional() @IsString() @MaxLength(80) categoria?: string; @IsOptional() @Type(()=>Number) @IsNumber() @Min(0) precio?: number; @IsOptional() @Type(()=>Number) @IsInt() @Min(0) stock?: number }

@Injectable()
class AuthGuard implements CanActivate {
  constructor(private readonly db: DbService, private readonly roles: string[] = []) {}
  canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest<Request & { usuario?: any }>()
    const token = req.headers.authorization?.replace(/^Bearer\s+/i,'')
    try {
      const claims = jwt.verify(token ?? '', process.env.JWT_SECRET ?? 'dev-only-change-this-secret') as any
      const user = this.db.db.prepare('SELECT id,nombre,correo,rol,activo FROM usuarios WHERE id=?').get(claims.sub) as any
      if (!user?.activo || (this.roles.length && !this.roles.includes(user.rol))) return false
      req.usuario = user; return true
    } catch { throw new UnauthorizedException('Sesión inválida o vencida') }
  }
}

@Injectable()
export class JwtGuard implements CanActivate {
  constructor(private readonly store: DbService) {}
  canActivate(ctx:ExecutionContext) {
    const req=ctx.switchToHttp().getRequest<Request & {usuario?:any}>(), token=req.headers.authorization?.replace(/^Bearer\s+/i,'')
    try { const c=jwt.verify(token??'',process.env.JWT_SECRET??'dev-only-change-this-secret') as any; const user=this.store.db.prepare('SELECT id,nombre,correo,rol,activo FROM usuarios WHERE id=?').get(c.sub) as any; if(!user?.activo) throw new Error(); req.usuario=user; return true }
    catch { throw new UnauthorizedException('Sesión inválida o vencida') }
  }
}
@Injectable()
export class AdminGuard extends JwtGuard implements CanActivate {
  constructor(store:DbService) { super(store) }
  canActivate(ctx:ExecutionContext) { super.canActivate(ctx); const req=ctx.switchToHttp().getRequest<Request & {usuario?:any}>(); if(req.usuario?.rol!=='administrador') throw new UnauthorizedException('Se requiere rol de administrador'); return true }
}

@ApiTags('acceso')
@Controller()
export class ApiController {
  private captchas = new Map<string, { answer: number; until: number }>()
  constructor(private readonly store: DbService) {}
  private get db() { return this.store.db }
  private auth(roles: string[] = []) { return new AuthGuard(this.store, roles) }
  @Get('health') health() { return { estado: 'ok', servicio: 'moda-caprichos-api' } }
  @Get('auth/captcha') captcha() { const a=randomInt(1,10), b=randomInt(1,10), id=randomUUID(); this.captchas.set(id,{answer:a+b,until:Date.now()+5*60_000}); return { id, pregunta: `${a} + ${b} = ?` } }
  @Post('auth/registro') async registro(@Body() dto: RegistroDto) {
    const strength = [dto.password.length>=12,/[a-z]/.test(dto.password)&&/[A-Z]/.test(dto.password),/\d/.test(dto.password),/[^A-Za-z0-9]/.test(dto.password)].filter(Boolean).length
    const nivel = strength >= 4 ? 'fuerte' : strength >= 2 ? 'intermedia' : 'débil'
    if (strength < 3) throw new BadRequestException({message:'Contraseña débil. Usa mayúsculas, minúsculas, números y símbolos.',fortaleza:nivel})
    const id=randomUUID(), correo=dto.correo.trim().toLowerCase()
    try { this.db.prepare('INSERT INTO usuarios(id,nombre,correo,password_hash,creado_en) VALUES(?,?,?,?,?)').run(id,dto.nombre.trim(),correo,await bcrypt.hash(dto.password,12),new Date().toISOString()) } catch { throw new BadRequestException('El correo ya está registrado') }
    return { id,correo,fortaleza:nivel }
  }
  @Post('auth/login') @HttpCode(200) async login(@Body() dto: LoginDto, @Req() req: Request) {
    const correo=dto.correo.trim().toLowerCase(), now=Date.now(), captcha=this.captchas.get(dto.captchaId)
    this.captchas.delete(dto.captchaId)
    if (!captcha || captcha.until<now || captcha.answer!==Number(dto.captchaRespuesta)) throw new UnauthorizedException('CAPTCHA inválido o vencido')
    const attempt=this.db.prepare('SELECT fallos,bloqueado_hasta FROM intentos WHERE correo=?').get(correo) as any
    if (attempt?.bloqueado_hasta>now) throw new UnauthorizedException({message:'Cuenta temporalmente bloqueada',reintentarEn:attempt.bloqueado_hasta})
    const user=this.db.prepare('SELECT * FROM usuarios WHERE correo=? AND activo=1').get(correo) as any
    const valido=!!user && await bcrypt.compare(dto.password,user.password_hash)
    const agent=String(req.headers['user-agent']??'desconocido').slice(0,300), ip=req.ip
    if (!valido) {
      const fallos=(attempt?.fallos??0)+1, bloqueo=fallos>=3?now+5*60_000:0
      this.db.prepare('INSERT INTO intentos(correo,fallos,bloqueado_hasta) VALUES(?,?,?) ON CONFLICT(correo) DO UPDATE SET fallos=excluded.fallos,bloqueado_hasta=excluded.bloqueado_hasta').run(correo,bloqueo?0:fallos,bloqueo)
      if (user) this.db.prepare('INSERT INTO accesos(usuario_id,correo,ip,browser,evento,fecha) VALUES(?,?,?,?,?,?)').run(user.id,correo,ip??'',agent,'intento_fallido',new Date().toISOString())
      throw new UnauthorizedException(bloqueo?{message:'Tres intentos fallidos; acceso bloqueado por cinco minutos'}:{message:`Credenciales incorrectas. Intento ${fallos} de 3`})
    }
    this.db.prepare('DELETE FROM intentos WHERE correo=?').run(correo)
    this.db.prepare('INSERT INTO accesos(usuario_id,correo,ip,browser,evento,fecha) VALUES(?,?,?,?,?,?)').run(user.id,correo,ip??'',agent,'ingreso',new Date().toISOString())
    const token=jwt.sign({sub:user.id,role:user.rol==='administrador'?'admin':'cliente',email:user.correo},process.env.JWT_SECRET??'dev-only-change-this-secret',{expiresIn:'8h'})
    return { token, usuario:{id:user.id,nombre:user.nombre,correo:user.correo,rol:user.rol} }
  }
  @Post('auth/recuperar') @HttpCode(200) async recuperar(@Body('correo') correo:string) {
    const user=this.db.prepare('SELECT id FROM usuarios WHERE correo=? AND activo=1').get(String(correo??'').trim().toLowerCase()) as any
    if (user) {
      const token=randomBytes(32).toString('hex'); this.db.prepare('INSERT INTO recuperaciones(token_hash,usuario_id,vence) VALUES(?,?,?)').run(createHash('sha256').update(token).digest('hex'),user.id,Date.now()+30*60_000)
      if (process.env.SMTP_HOST) {
        const transporter=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT??587),secure:process.env.SMTP_SECURE==='true',auth:process.env.SMTP_USER?{user:process.env.SMTP_USER,pass:process.env.SMTP_PASSWORD}:undefined})
        const url=`${(process.env.PUBLIC_APP_URL??'http://localhost:8080').replace(/\/$/,'')}/acceso?token=${token}`
        await transporter.sendMail({from:process.env.SMTP_FROM??'Moda y Caprichos <no-reply@example.com>',to:String(correo),subject:'Recuperación de contraseña',text:`Usa este enlace dentro de 30 minutos para restablecer tu contraseña: ${url}`})
      } else if (process.env.NODE_ENV!=='production') return {mensaje:'Modo demostración: ingresa el token generado y una nueva contraseña.',token_demostracion:token}
    }
    return {mensaje:'Si la cuenta existe, se enviarán instrucciones.'}
  }
  @Post('auth/restablecer') @HttpCode(200) async restablecer(@Body() b:{token:string;password:string}) {
    if (!b.token || !b.password || b.password.length<8) throw new BadRequestException('Token o contraseña inválidos')
    const hash=createHash('sha256').update(b.token).digest('hex'), row=this.db.prepare('SELECT * FROM recuperaciones WHERE token_hash=? AND usado=0 AND vence>?').get(hash,Date.now()) as any
    if (!row) throw new BadRequestException('El enlace expiró o ya fue utilizado')
    const strong=[/[a-z]/.test(b.password)&&/[A-Z]/.test(b.password),/\d/.test(b.password),/[^A-Za-z0-9]/.test(b.password),b.password.length>=12].filter(Boolean).length
    if(strong<3) throw new BadRequestException('La contraseña debe ser al menos intermedia')
    this.db.prepare('UPDATE usuarios SET password_hash=? WHERE id=?').run(await bcrypt.hash(b.password,12),row.usuario_id); this.db.prepare('UPDATE recuperaciones SET usado=1 WHERE token_hash=?').run(hash); return {mensaje:'Contraseña actualizada'}
  }
  @Post('auth/logout') @ApiBearerAuth() @UseGuards(JwtGuard) logout(@Req() req:Request & {usuario?:any}) { this.db.prepare('INSERT INTO accesos(usuario_id,correo,ip,browser,evento,fecha) VALUES(?,?,?,?,?,?)').run(req.usuario.id,req.usuario.correo,req.ip??'',String(req.headers['user-agent']??'desconocido').slice(0,300),'salida',new Date().toISOString()); return {mensaje:'Sesión cerrada'} }
  @Get('productos/publico') productosPublicos() { return this.db.prepare('SELECT id,nombre,descripcion,categoria,precio,stock,activo FROM productos WHERE activo=1 ORDER BY creado_en DESC').all() }
  @ApiBearerAuth() @UseGuards(AdminGuard) @Get('productos') productos(@Query('todos') todos='false') { return this.db.prepare(`SELECT * FROM productos ${todos==='true'?'':'WHERE activo=1'} ORDER BY creado_en DESC`).all() }
  @ApiBearerAuth() @UseGuards(AdminGuard) @Post('productos') crear(@Body() dto:ProductoDto) { const id=dto.id??randomUUID(), now=new Date().toISOString(); this.db.prepare('INSERT INTO productos(id,nombre,descripcion,categoria,precio,stock,creado_en,actualizado_en) VALUES(?,?,?,?,?,?,?,?)').run(id,dto.nombre.trim(),dto.descripcion??'',dto.categoria??'',dto.precio??0,dto.stock??0,now,now); return this.db.prepare('SELECT * FROM productos WHERE id=?').get(id) }
  @ApiBearerAuth() @UseGuards(AdminGuard) @Put('productos/:id') actualizar(@Body() dto:ProductoDto,@Req() req:Request) { const id=String(req.params.id); const exists=this.db.prepare('SELECT id FROM productos WHERE id=? AND activo=1').get(id); if(!exists) throw new NotFoundException(); this.db.prepare('UPDATE productos SET nombre=?,descripcion=?,categoria=?,precio=?,stock=?,actualizado_en=? WHERE id=?').run(dto.nombre.trim(),dto.descripcion??'',dto.categoria??'',dto.precio??0,dto.stock??0,new Date().toISOString(),id); return this.db.prepare('SELECT * FROM productos WHERE id=?').get(id) }
  @ApiBearerAuth() @UseGuards(AdminGuard) @Delete('productos/:id') bajaLogica(@Req() req:Request) { const result=this.db.prepare('UPDATE productos SET activo=0,actualizado_en=? WHERE id=? AND activo=1').run(new Date().toISOString(),String(req.params.id)); if(!result.changes) throw new NotFoundException(); return {mensaje:'Producto eliminado lógicamente'} }
  @ApiBearerAuth() @Get('reportes/resumen') @UseGuards(AdminGuard) resumen() { const count=(q:string)=>Number((this.db.prepare(q).get() as any).n); return {productos_activos:count('SELECT count(*) n FROM productos WHERE activo=1'),clientes:count("SELECT count(*) n FROM usuarios WHERE rol='cliente' AND activo=1"),accesos_hoy:count("SELECT count(*) n FROM accesos WHERE evento='ingreso' AND date(fecha)=date('now')"),intentos_bloqueados:count('SELECT count(*) n FROM intentos WHERE bloqueado_hasta>CAST(strftime(\'%s\',\'now\') AS INTEGER)*1000')} }
  @ApiBearerAuth() @Get('reportes/accesos') @UseGuards(AdminGuard) accesos() { return this.db.prepare('SELECT a.*,u.nombre FROM accesos a LEFT JOIN usuarios u ON u.id=a.usuario_id ORDER BY a.fecha DESC LIMIT 500').all() }
  private datosReporte(desde:string,hasta:string) {
    if(!/^\d{4}-\d{2}-\d{2}$/.test(desde)||!/^\d{4}-\d{2}-\d{2}$/.test(hasta)||desde>hasta) throw new BadRequestException('Indica un rango de fechas válido.')
    const count=(sql:string,...params:string[])=>Number((this.db.prepare(sql).get(...params) as any).n)
    return {desde,hasta,metricas:[
      ['Productos registrados',count('SELECT count(*) n FROM productos WHERE date(creado_en) BETWEEN date(?) AND date(?)',desde,hasta)],
      ['Clientes registrados',count("SELECT count(*) n FROM usuarios WHERE rol='cliente' AND date(creado_en) BETWEEN date(?) AND date(?)",desde,hasta)],
      ['Ingresos al sistema',count("SELECT count(*) n FROM accesos WHERE evento='ingreso' AND date(fecha) BETWEEN date(?) AND date(?)",desde,hasta)],
      ['Salidas del sistema',count("SELECT count(*) n FROM accesos WHERE evento='salida' AND date(fecha) BETWEEN date(?) AND date(?)",desde,hasta)],
      ['Intentos fallidos',count("SELECT count(*) n FROM accesos WHERE evento='intento_fallido' AND date(fecha) BETWEEN date(?) AND date(?)",desde,hasta)],
    ] as [string,number][] }
  }
  @ApiBearerAuth() @Get('reportes/pdf') @UseGuards(AdminGuard) pdf(@Query('desde') desde:string,@Query('hasta') hasta:string,@Res() res:Response) {
    const reporte=this.datosReporte(desde,hasta), filas=reporte.metricas
    res.setHeader('Content-Type','application/pdf'); res.setHeader('Content-Disposition','inline; filename="reporte-moda-caprichos.pdf"')
    const pdf=new PDFDocument({margin:52}); pdf.pipe(res); pdf.fontSize(21).fillColor('#a72870').text('Moda y Caprichos',{align:'center'}); pdf.moveDown(.4).fontSize(15).fillColor('#222').text('Reporte de actividad'); pdf.moveDown(.3).fontSize(10).fillColor('#444').text(`Periodo: ${desde} al ${hasta}`); pdf.moveDown(.3).fontSize(9).fillColor('#666').text(`Generado: ${new Date().toLocaleString('es-BO')}`); pdf.moveDown(1)
    filas.forEach(([k,v])=>{pdf.roundedRect(52,pdf.y,490,34,5).fillAndStroke('#fff5fa','#efd5e4'); pdf.fillColor('#333').fontSize(11).text(String(k),64,pdf.y+11,{continued:true}); pdf.text(String(v),{align:'right'}); pdf.moveDown(.6)})
    pdf.moveDown(1).fontSize(9).fillColor('#777').text('Los datos se generan desde la base de datos del sistema.'); pdf.end()
  }
}