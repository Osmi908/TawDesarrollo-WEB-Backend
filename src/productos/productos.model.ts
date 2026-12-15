export interface Categoria { id: string; nombre: string; descripcion?: string }
export interface Variante { id: string; nombre: string; talla?: string; color?: string; precio_compra?: number; precio_venta?: number; existencia_fisica: number; disponibilidad_live: number }
export interface Producto { id: string; nombre: string; descripcion: string; categoria_id: string; imagen?: string; publicado: boolean; mostrar_cantidad: boolean; destacado_live: boolean; variantes: Variante[] }

export interface varianteSurtidoDTO {
  talla: string
  color: string
  cantidad: number
}

export interface productoEntradaDTO {
  nombre: string
  categoria_id: string
  descripcion: string
  imagen: string
  precio_compra: number | ''
  precio_venta: number | ''
  surtido: varianteSurtidoDTO[]
}
