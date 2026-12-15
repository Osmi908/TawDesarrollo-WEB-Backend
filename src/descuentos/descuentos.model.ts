export interface Descuento { id: string; nombre: string; condiciones: string; vigencia_inicio: string; vigencia_fin: string; cliente_ids: string[]; usos: string[] }
export interface CrearDescuentoDTO { nombre: string; condiciones: string; vigencia_inicio: string; vigencia_fin: string }
