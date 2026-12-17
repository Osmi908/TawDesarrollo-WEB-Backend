import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { Usuario } from '@/models/modelos'
import { useDatos } from '@/utils/ProveedorDatos'
import { Boton, Campo, Marca, Mensaje } from '@/utils/Componentes'
import { autenticarConAPI, obtenerCaptchaAPI, registrarConAPI, restablecerConAPI, solicitarRecuperacionAPI } from './AutenticacionService'
import { cerrarSesion } from './manejadorJWT'
import { esContrasenaSegura, patrones } from '@/utils/validaciones'

const schemaAcceso = z.object({ nombre: z.string().optional().refine((valor) => !valor || patrones.nombre.test(valor.trim()), 'Usa un nombre de 2 a 80 caracteres; solo letras, espacios, punto, apóstrofo o guion.'), correo: z.string().trim().regex(patrones.correo, 'Ingresa un correo válido.'), clave: z.string().optional() })
type DatosAcceso = z.infer<typeof schemaAcceso>

export function Acceso() {
  const { ingresar, guardar } = useDatos()
  const [registro, setRegistro] = useState(false)
  const [recuperar, setRecuperar] = useState(() => new URLSearchParams(window.location.search).has('token'))
  const [tokenReset, setTokenReset] = useState(() => new URLSearchParams(window.location.search).get('token') ?? '')
  const [tokenSimulado, setTokenSimulado] = useState(false)
  const [captcha, setCaptcha] = useState<{id:string;pregunta:string}|null>(null)
  const [respuestaCaptcha,setRespuestaCaptcha]=useState('')
  const [error, setError] = useState('')
  const [fortaleza,setFortaleza]=useState('Débil')
  const apiHabilitada=Boolean(import.meta.env.VITE_API_URL)
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<DatosAcceso>({ resolver: zodResolver(schemaAcceso), defaultValues: { nombre: '', correo: '', clave: '' } })

  const cargarCaptcha=async()=>{try{setCaptcha(await obtenerCaptchaAPI());setRespuestaCaptcha('')}catch{setCaptcha(null)}}
  useEffect(()=>{if(apiHabilitada&&!registro&&!recuperar)void cargarCaptcha()},[apiHabilitada,registro,recuperar])

  const enviar = async (valores: DatosAcceso) => {
    setError('')
    const correo = valores.correo.trim().toLocaleLowerCase()
    if (recuperar) {
      try {
        if(tokenReset){if(!valores.clave){setError('Escribe una contraseña nueva.');return}await restablecerConAPI(tokenReset,valores.clave);setError('Contraseña actualizada. Inicia sesión con la nueva clave.');setRecuperar(false);setTokenReset('');setTokenSimulado(false)}
        else {const respuesta=await solicitarRecuperacionAPI(correo);if(respuesta.token_demostracion){setTokenReset(respuesta.token_demostracion);setTokenSimulado(true);setError('')}else setError(respuesta.mensaje??'Si la cuenta existe, se enviarán instrucciones al correo registrado.')}
      } catch(e) { setError(errorApi(e,'No se pudo procesar la recuperación.')) }
      return
    }
    if(!valores.clave){setError('Escribe una contraseña.');return}
    if (registro) {
      if(!apiHabilitada){setError('Inicia NestJS y configura VITE_API_URL para crear cuentas con contraseñas protegidas.');return}
      if (!esContrasenaSegura(valores.clave)) { setError('Usa al menos 12 caracteres e incluye mayúscula, minúscula, número y símbolo.'); return }
      try{const respuesta=await registrarConAPI(valores.nombre?.trim()||'Cliente',correo,valores.clave);setRegistro(false);setError(`Cuenta creada. Fortaleza de contraseña: ${respuesta.fortaleza}. Inicia sesión.`)}catch(e){setError(errorApi(e,'No se pudo crear la cuenta.'))}
    } else if (apiHabilitada) {
      if(!captcha){setError('El CAPTCHA no está disponible. Comprueba que el backend esté iniciado.');return}
      try {
        const claims=await autenticarConAPI({userName:correo,password:valores.clave,captchaId:captcha.id,captchaRespuesta:respuestaCaptcha})
        const remota=JSON.parse(localStorage.getItem('usuario-api')??'null') as {id:string;nombre:string;correo:string;rol:'cliente'|'administrador'}|null
        if(!remota)throw new Error('La API no devolvió el perfil del usuario.')
        const perfil:Usuario={id:remota.id,nombre:remota.nombre,correo:remota.correo,rol:remota.rol}
        await guardar(actual=>({...actual,usuarios:[...actual.usuarios.filter(u=>u.id!==perfil.id),perfil]}),'sincronizar perfil del backend','usuarios')
        const rol=claims.find(claim=>claim.nombre==='role')?.valor
        ingresar(perfil,claims)
        navigate(rol==='admin'?'/administracion/resumen':'/cliente/inicio')
      } catch(e) { cerrarSesion();setError(errorApi(e,'La API rechazó el acceso o no está disponible.'));void cargarCaptcha() }
    } else setError('Inicia NestJS y configura VITE_API_URL para iniciar sesión con seguridad.')
  }

  const cambiarClave=(valor:string)=>{const n=[valor.length>=12,/[a-z]/.test(valor)&&/[A-Z]/.test(valor),/\d/.test(valor),/[^A-Za-z0-9]/.test(valor)].filter(Boolean).length;setFortaleza(n>=4?'Fuerte':n>=2?'Intermedia':'Débil')}
  return <main className="container py-5"><div className="row justify-content-center align-items-center g-4"><section className="col-lg-5"><Marca /><h1 className="display-6 mt-4">Un espacio para tus nuevos favoritos.</h1><p className="text-secondary">Explora prendas, reserva y coordina cada paso de tu compra con Moda y Caprichos.</p><span className="badge text-bg-info">✦ Atención cercana en cada Live</span></section><section className="col-lg-5"><div className="card shadow-sm"><div className="card-body p-4"><div className="small text-uppercase text-primary fw-bold">MODA Y CAPRICHOS</div><h2 className="h3">{recuperar?'Recuperar contraseña':registro ? 'Crea tu cuenta' : 'Qué gusto verte'}</h2><p className="text-secondary">{registro ? 'Regístrate para reservar y consultar tus compras.' : recuperar?'Solicita instrucciones o define una nueva contraseña.':'Ingresa para continuar con tu experiencia.'}</p><form onSubmit={handleSubmit(enviar)}>{registro && <Campo etiqueta="Nombre completo" placeholder="Tu nombre" autoComplete="name" {...register('nombre')} error={errors.nombre?.message} />}{(!recuperar||!tokenReset)&&<Campo etiqueta="Correo electrónico" type="email" placeholder="tu@correo.com" autoComplete="email" {...register('correo')} error={errors.correo?.message} />}{recuperar&&tokenReset&&<>{tokenSimulado?<div className="alert alert-info mt-3" role="status"><strong>📧 Envío de correo simulado</strong><p className="mb-2">En un sistema real, este código se enviaría al correo indicado.</p><div className="bg-white border rounded p-3 text-center"><span className="d-block small text-secondary">Código de recuperación</span><code className="fs-5 fw-bold text-break">{tokenReset}</code></div><small className="d-block mt-2">El código vence en 30 minutos y solo se puede usar una vez.</small></div>:<Campo etiqueta="Token de recuperación" value={tokenReset} readOnly/>}<Campo etiqueta="Nueva contraseña" type="password" autoComplete="new-password" {...register('clave',{onChange:e=>cambiarClave(e.target.value)})} />{apiHabilitada&&<div className="small mb-2">Fortaleza: <strong>{fortaleza}</strong></div>}</>}{!recuperar&&<><Campo etiqueta="Contraseña" type="password" placeholder={registro?'Mínimo 12 caracteres, con mayúscula, número y símbolo':'Tu contraseña'} autoComplete={registro ? 'new-password' : 'current-password'} {...register('clave',{onChange:e=>cambiarClave(e.target.value)})} error={errors.clave?.message} />{registro&&apiHabilitada&&<div className="small mb-2">Fortaleza de contraseña: <strong>{fortaleza}</strong></div>}{apiHabilitada&&!registro&&<label className="form-label w-100">CAPTCHA · {captcha?.pregunta??'cargando…'}<input className="form-control" inputMode="numeric" value={respuestaCaptcha} onChange={e=>setRespuestaCaptcha(e.target.value)} required /></label>}</>}{error && <Mensaje tipo={error.startsWith('Cuenta creada')||error.startsWith('Contraseña actualizada')||error.startsWith('Si la cuenta')?'ok':'error'}>{error}</Mensaje>}<Boton type="submit" disabled={isSubmitting}>{recuperar?(tokenReset?'Cambiar contraseña':'Generar código de recuperación'):registro ? 'Crear cuenta' : 'Iniciar sesión'} ↗</Boton></form><p className="mt-3 mb-0">{!recuperar&&!registro&&<button className="btn btn-link p-0 me-3" onClick={()=>{setError('');setTokenSimulado(false);setRecuperar(true)}}>Olvidé mi contraseña</button>}{recuperar?'¿Recordaste la contraseña?':registro ? '¿Ya tienes cuenta?' : '¿Aún no tienes cuenta?'} <button className="btn btn-link p-0 align-baseline" onClick={() => { setError('');setRecuperar(false);setTokenReset('');setTokenSimulado(false); setRegistro(!registro) }}>{recuperar||registro ? 'Iniciar sesión' : 'Regístrate'}</button></p>{!apiHabilitada&&<div className="alert alert-info mt-3 mb-0"><b>Modo local de demostración</b><br />Para usar NestJS, configura VITE_API_URL en `.env.local`.</div>}</div></div></section></div></main>
}

function errorApi(error:unknown,alternativa:string):string {
  if(typeof error==='object'&&error!==null&&'response' in error){const response=(error as {response?:{data?:{message?:string|string[]}}}).response?.data?.message;if(Array.isArray(response))return response.join(' ');if(response)return response}
  return error instanceof Error?error.message:alternativa
}
