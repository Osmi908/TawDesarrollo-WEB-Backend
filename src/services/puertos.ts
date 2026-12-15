import type { DatosApp } from '@/models/modelos'

export interface RepositorioDatos {
  cargar(): Promise<DatosApp>
  guardar(datos: DatosApp): Promise<void>
}

export interface ServicioAsistente {
  responder(mensaje: string, datos: DatosApp, usuarioId: string): Promise<string>
}
