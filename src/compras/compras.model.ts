export type EstadoPago = 'pendiente_revision' | 'confirmado' | 'rechazado'
export interface Compra { id: string; cliente_id: string; reserva_ids: string[]; producto_ids: string[]; confirmada: boolean; confirmada_en?: string; cancelada?: boolean; creada_en: string; transmision_id?: string }
export interface Comprobante { id: string; compra_id: string; cliente_id: string; nombre_archivo: string; contenido?: string; nota?: string; recibido_en: string; estado: EstadoPago; observacion?: string }

export interface crearCompraDTO {
  reserva_id: string
}

export interface comprobantePagoDTO {
  compra_id: string
  nombre_archivo: string
  contenido: string
  nota?: string
}
