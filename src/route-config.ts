export const rutas = {
  inicio: '/',
  tienda: '/tienda',
  prenda: '/prenda/:id',
  acceso: '/acceso',
  cliente: { base: '/cliente', seccion: '/cliente/:seccion', inicio: '/cliente/inicio' },
  administracion: { base: '/administracion', seccion: '/administracion/:seccion', resumen: '/administracion/resumen' },
} as const

export type EnlacePanel = [seccion: string, icono: string, texto: string]

export const enlacesCliente: EnlacePanel[] = [
  ['inicio', '⌂', 'Resumen'], ['perfil', '◉', 'Mi perfil'], ['compras', '▤', 'Mis compras'], ['reservas', '◷', 'Mis reservas'],
  ['entregas', '⌖', 'Entregas'], ['puntos', '✦', 'Puntos y canjes'], ['promociones', '♡', 'Sorteos y descuentos'], ['asistente', '✧', 'Asistente IA'],
]

export const enlacesAdministracion: EnlacePanel[] = [
  ['resumen', '⌂', 'Dashboard'], ['productos', '◇', 'Productos y categorías'], ['inventario', '▦', 'Inventario'], ['live', '◉', 'Transmisiones Live'],
  ['reservas', '◷', 'Reservas'], ['pedidos', '▣', 'Pedidos: pago y entrega'], ['pagos', '▤', 'Pagos'], ['entregas', '⌖', 'Entregas'],
  ['asistente', '✧', 'Asistente IA'], ['sorteos', '♧', 'Sorteos'], ['descuentos', '♡', 'Descuentos'], ['puntos', '✦', 'Puntos y canjes'], ['reportes', '▥', 'Reportes y auditoría'],
]
