export type EstadoReserva = 'solicitada' | 'aceptada' | 'vencida' | 'cancelada' | 'asociada_compra'
export interface Reserva { id: string; cliente_id: string; producto_id: string; variante_id: string; cantidad: number; estado: EstadoReserva; creada_en: string; vence_en?: string; compra_id?: string; transmision_id?: string }

export interface crearReservaDTO {
  producto_id: string
  variante_id: string
  cantidad: number
}
