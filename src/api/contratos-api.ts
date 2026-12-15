import type { DatosApp } from '@/models/modelos'

/** Contenedor de transporte para respuestas de la futura API REST. */
export interface RespuestaApi<T> {
  datos: T
  mensaje?: string
}

/** Error normalizado para no acoplar aplicación/presentación al transporte HTTP. */
export interface ErrorApi {
  codigo: string
  mensaje: string
  detalles?: Record<string, string[]>
}

/** DTO de sincronización local, sujeto al contrato OpenAPI que se aprobará para el backend. */
export type DtoSincronizacion = DatosApp
