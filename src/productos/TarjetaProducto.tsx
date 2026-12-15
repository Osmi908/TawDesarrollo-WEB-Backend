import { Link } from 'react-router-dom'
import type { Producto } from '@/models/modelos'

export function TarjetaProducto({ producto }: { producto: Producto }) {
  const precio = producto.variantes.find((variante) => variante.precio_venta != null)?.precio_venta
  return <article className="card h-100 shadow-sm"><Link className="text-decoration-none text-dark" to={`/prenda/${producto.id}`}><div className="bg-light text-center p-4"><div className="ratio ratio-4x3">{producto.imagen ? <img className="img-fluid object-fit-cover" src={producto.imagen} alt={producto.nombre} /> : <div className="d-flex align-items-center justify-content-center fs-1 text-secondary">♧</div>}</div>{producto.destacado_live && <span className="badge text-bg-primary mt-2">✦ Destacado Live</span>}</div><div className="card-body"><h3 className="h5">{producto.nombre}</h3><p className="text-secondary">{producto.descripcion || 'Consulta los detalles de esta prenda.'}</p><div className="d-flex justify-content-between align-items-center gap-2"><span className={precio == null ? 'text-secondary small' : 'fw-bold'}>{precio == null ? 'Consultar precio' : `Bs ${precio.toFixed(2)}`}</span><span className="text-primary small">Ver detalle ↗</span></div></div></Link></article>
}
