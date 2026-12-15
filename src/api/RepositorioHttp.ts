import type { DatosApp } from '@/models/modelos'
import type { RespuestaApi } from '@/api/contratos-api'
import type { RepositorioDatos } from '@/services/puertos'

/** Adaptador preparado para la futura API REST. No se selecciona en la configuración local. */
export class RepositorioHttp implements RepositorioDatos {
  constructor(private readonly baseUrl: string) {}

  async cargar(): Promise<DatosApp> {
    const respuesta = await fetch(`${this.baseUrl}/datos`)
    if (!respuesta.ok) throw new Error('No se pudo consultar la API')
    const cuerpo = await respuesta.json() as RespuestaApi<DatosApp>
    return cuerpo.datos
  }

  async guardar(datos: DatosApp): Promise<void> {
    const cuerpo: RespuestaApi<DatosApp> = { datos }
    const respuesta = await fetch(`${this.baseUrl}/datos`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) })
    if (!respuesta.ok) throw new Error('No se pudieron guardar los datos en la API')
  }
}
