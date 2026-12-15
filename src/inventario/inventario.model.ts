export interface MovimientoInventario { id: string; producto_id: string; variante_id: string; tipo: 'entrada' | 'salida' | 'ajuste' | 'canje'; cantidad: number; motivo: string; fecha: string; actor_id: string }
export interface AjusteInventarioDTO { producto_id: string; variante_id: string; cantidad: number; motivo: string; modo: 'entrada' | 'ajuste' }
