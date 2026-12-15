import type { Usuario } from '@/auth/auth.model'
import type { Categoria, Producto } from '@/productos/productos.model'
import type { TransmisionLive } from '@/live/transmisiones.model'
import type { MovimientoInventario } from '@/inventario/inventario.model'
import type { Reserva } from '@/reservas/reservas.model'
import type { Compra, Comprobante } from '@/compras/compras.model'
import type { PropuestaEntrega, PuntoHabitual } from '@/entregas/entregas.model'
import type { MovimientoPuntos, ReglaPuntos, PrendaCanje, Canje } from '@/puntos/puntos.model'
import type { Sorteo } from '@/sorteos/sorteos.model'
import type { Descuento } from '@/descuentos/descuentos.model'
import type { MensajeIA } from '@/asistente/asistente.model'
import type { EventoAuditoria } from '@/reportes/reportes.model'

export type { Rol, Usuario } from '@/auth/auth.model'
export type { Categoria, Producto, Variante } from '@/productos/productos.model'
export type { TransmisionLive } from '@/live/transmisiones.model'
export type { MovimientoInventario } from '@/inventario/inventario.model'
export type { EstadoReserva, Reserva } from '@/reservas/reservas.model'
export type { EstadoPago, Compra, Comprobante } from '@/compras/compras.model'
export type { ModalidadEntrega, EstadoEntrega, PropuestaEntrega, PuntoHabitual } from '@/entregas/entregas.model'
export type { MovimientoPuntos, ReglaPuntos, PrendaCanje, Canje } from '@/puntos/puntos.model'
export type { Sorteo } from '@/sorteos/sorteos.model'
export type { Descuento } from '@/descuentos/descuentos.model'
export type { MensajeIA } from '@/asistente/asistente.model'
export type { EventoAuditoria } from '@/reportes/reportes.model'

export interface DatosApp {
  usuarios: Usuario[]
  categorias: Categoria[]
  productos: Producto[]
  transmisiones: TransmisionLive[]
  movimientos_inventario: MovimientoInventario[]
  reservas: Reserva[]
  compras: Compra[]
  comprobantes: Comprobante[]
  entregas: PropuestaEntrega[]
  puntos_habituales: PuntoHabitual[]
  movimientos_puntos: MovimientoPuntos[]
  reglas_puntos: ReglaPuntos[]
  prendas_canje: PrendaCanje[]
  canjes: Canje[]
  sorteos: Sorteo[]
  descuentos: Descuento[]
  mensajes_ia: MensajeIA[]
  auditoria: EventoAuditoria[]
  instrucciones_pago: string
}

export const crearId = () => crypto.randomUUID()
export const fechaISO = () => new Date().toISOString()

export function crearDatosIniciales(): DatosApp {
  return { usuarios: [], categorias: [], productos: [], transmisiones: [], movimientos_inventario: [], reservas: [], compras: [], comprobantes: [], entregas: [], puntos_habituales: [], movimientos_puntos: [], reglas_puntos: [], prendas_canje: [], canjes: [], sorteos: [], descuentos: [], mensajes_ia: [], auditoria: [], instrucciones_pago: '' }
}
