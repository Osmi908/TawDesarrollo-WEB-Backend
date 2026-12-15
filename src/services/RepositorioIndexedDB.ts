import { crearDatosIniciales, type DatosApp } from '@/models/modelos'
import type { RepositorioDatos } from '@/services/puertos'

const NOMBRE_DB = 'moda-y-caprichos-react'
const VERSION_DB = 1
const TIENDA = 'datos'

function abrirDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const solicitud = indexedDB.open(NOMBRE_DB, VERSION_DB)
    solicitud.onupgradeneeded = () => solicitud.result.createObjectStore(TIENDA)
    solicitud.onsuccess = () => resolve(solicitud.result)
    solicitud.onerror = () => reject(solicitud.error ?? new Error('No se pudo abrir IndexedDB'))
  })
}

export class RepositorioIndexedDB implements RepositorioDatos {
  async cargar(): Promise<DatosApp> {
    const db = await abrirDB()
    const datos = await new Promise<DatosApp | undefined>((resolve, reject) => {
      const solicitud = db.transaction(TIENDA, 'readonly').objectStore(TIENDA).get('principal')
      solicitud.onsuccess = () => resolve(solicitud.result as DatosApp | undefined)
      solicitud.onerror = () => reject(solicitud.error)
    })
    db.close()
    if (datos) {
      let migrado = false
      const usuarios = datos.usuarios.map((usuario) => {
        if (usuario.clave === undefined) return usuario
        const { clave: _clave, ...perfil } = usuario
        void _clave
        migrado = true
        return perfil
      })
      const limpio = migrado ? { ...datos, usuarios } : datos
      if (migrado) await this.guardar(limpio)
      return limpio
    }
    const inicial = crearDatosIniciales()
    await this.guardar(inicial)
    return inicial
  }

  async guardar(datos: DatosApp): Promise<void> {
    const db = await abrirDB()
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(TIENDA, 'readwrite')
      tx.objectStore(TIENDA).put(datos, 'principal')
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error ?? new Error('No se pudieron guardar los datos'))
      tx.onabort = () => reject(tx.error ?? new Error('La operación fue cancelada'))
    })
    db.close()
  }
}
