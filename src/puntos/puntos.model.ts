export interface MovimientoPuntos { id: string; cliente_id: string; cantidad: number; tipo: 'acumulacion' | 'debito' | 'ajuste'; referencia: string; fecha: string }
export interface ReglaPuntos { id: string; nombre: string; puntos_por_compra: number; activa: boolean }
export interface PrendaCanje { id: string; producto_id: string; variante_id: string; costo_puntos: number; disponible: number; publicada: boolean }
export interface Canje { id: string; cliente_id: string; prenda_id: string; puntos: number; estado: 'solicitado' | 'aprobado' | 'rechazado'; fecha: string }
export interface CrearCanjeDTO { prenda_id: string }
