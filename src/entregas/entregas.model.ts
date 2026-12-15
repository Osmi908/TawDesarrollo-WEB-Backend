export type ModalidadEntrega = 'encuentro' | 'paqueteria' | 'punto_habitual'
export type EstadoEntrega = 'pendiente' | 'propuesta_cliente' | 'cambio_propuesto' | 'confirmada' | 'recibida'
export interface PropuestaEntrega { id: string; compra_id: string; cliente_id: string; modalidad: ModalidadEntrega; fecha?: string; hora?: string; lugar?: string; observaciones?: string; empresa?: string; sucursal?: string; punto_habitual_id?: string; estado: EstadoEntrega; codigo?: string; historial: { fecha: string; actor: string; detalle: string }[] }
export interface PuntoHabitual { id: string; cliente_id: string; nombre: string; direccion: string; referencia?: string }

export interface propuestaEntregaDTO {
  compra_id: string
  modalidad: ModalidadEntrega
  fecha?: string
  hora?: string
  lugar?: string
  empresa?: string
  sucursal?: string
  punto_habitual_id?: string
  observaciones?: string
}
