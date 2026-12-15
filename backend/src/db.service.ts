import { Injectable, OnModuleInit } from '@nestjs/common'
import initSqlJs, { Database as SqlDatabase, SqlValue } from 'sql.js'
import { dirname, resolve } from 'node:path'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

class ConsultaSql {
  constructor(private readonly db:SqlDatabase,private readonly sql:string,private readonly persistir:()=>void){}
  get(...parametros:SqlValue[]){const statement=this.db.prepare(this.sql);try{statement.bind(parametros);return statement.step()?statement.getAsObject():undefined}finally{statement.free()}}
  all(...parametros:SqlValue[]){const statement=this.db.prepare(this.sql),filas:Record<string,SqlValue>[]=[];try{statement.bind(parametros);while(statement.step())filas.push(statement.getAsObject() as Record<string,SqlValue>);return filas}finally{statement.free()}}
  run(...parametros:SqlValue[]){this.db.run(this.sql,parametros);const changes=this.db.getRowsModified();this.persistir();return{changes}}
}

class BaseSqlite {
  constructor(private readonly db:SqlDatabase,private readonly ruta:string){}
  prepare(sql:string){return new ConsultaSql(this.db,sql,()=>this.persistir())}
  exec(sql:string){this.db.exec(sql);this.persistir()}
  pragma(_directiva:string){}
  private persistir(){writeFileSync(this.ruta,Buffer.from(this.db.export()))}
}

@Injectable()
export class DbService implements OnModuleInit {
  db!:BaseSqlite
  async onModuleInit() {
    const file=resolve(process.env.DB_FILE??'./data/moda.db')
    mkdirSync(dirname(file),{recursive:true})
    const SQL=await initSqlJs({locateFile:(nombre)=>require.resolve(`sql.js/dist/${nombre}`)})
    const sqlite=existsSync(file)?new SQL.Database(new Uint8Array(readFileSync(file))):new SQL.Database()
    this.db=new BaseSqlite(sqlite,file)
    this.db.exec(`CREATE TABLE IF NOT EXISTS usuarios(id TEXT PRIMARY KEY,nombre TEXT NOT NULL,correo TEXT UNIQUE NOT NULL,password_hash TEXT NOT NULL,rol TEXT NOT NULL DEFAULT 'cliente',activo INTEGER NOT NULL DEFAULT 1,creado_en TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS productos(id TEXT PRIMARY KEY,nombre TEXT NOT NULL,descripcion TEXT NOT NULL DEFAULT '',categoria TEXT NOT NULL DEFAULT '',precio REAL NOT NULL DEFAULT 0,stock INTEGER NOT NULL DEFAULT 0,activo INTEGER NOT NULL DEFAULT 1,creado_en TEXT NOT NULL,actualizado_en TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS accesos(id INTEGER PRIMARY KEY AUTOINCREMENT,usuario_id TEXT,correo TEXT NOT NULL,ip TEXT,browser TEXT,evento TEXT NOT NULL,fecha TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS intentos(correo TEXT PRIMARY KEY,fallos INTEGER NOT NULL DEFAULT 0,bloqueado_hasta INTEGER NOT NULL DEFAULT 0);
      CREATE TABLE IF NOT EXISTS recuperaciones(token_hash TEXT PRIMARY KEY,usuario_id TEXT NOT NULL,vence INTEGER NOT NULL,usado INTEGER NOT NULL DEFAULT 0);`)
    const existe=this.db.prepare('SELECT id FROM usuarios WHERE correo=?').get('admin@modaycaprichos.local')
    if(!existe&&process.env.ADMIN_PASSWORD){
      const bcrypt=require('bcryptjs') as typeof import('bcryptjs')
      this.db.prepare('INSERT INTO usuarios(id,nombre,correo,password_hash,rol,creado_en) VALUES(?,?,?,?,?,?)').run('admin-inicial','Administración','admin@modaycaprichos.local',bcrypt.hashSync(process.env.ADMIN_PASSWORD,12),'administrador',new Date().toISOString())
    }
  }
}
