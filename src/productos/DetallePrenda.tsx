import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useDatos } from '@/utils/ProveedorDatos'
import { Vacio } from '@/utils/Componentes'
import { disponibilidadCliente } from '@/utils/compartidos'
import { CompraRapida } from '@/compras/CompraRapida'

export function DetallePrenda() {
  const { id } = useParams()
  const { datos } = useDatos()
  const producto = datos.productos.find((item) => item.id === id)
  const [variante, setVariante] = useState('')
  const [cantidad, setCantidad] = useState(1)
  if (!producto) return <main className="container py-5"><Vacio titulo="Prenda no disponible" detalle="El producto puede haberse retirado del catálogo." /><Link to="/tienda" className="btn btn-outline-primary">Volver al catálogo</Link></main>
  const seleccion = producto.variantes.find((item) => item.id === variante) ?? producto.variantes[0]
  const precio = seleccion?.precio_venta
  const reservable = seleccion ? disponibilidadCliente(datos, producto, seleccion.id) : 0
  return <main className="container py-4"><div className="row g-4"><div className="col-lg-6"><div className="card bg-light p-4 text-center"><div className="ratio ratio-1x1">{producto.imagen ? <img className="img-fluid object-fit-cover" src={producto.imagen} alt={producto.nombre} /> : <div className="d-flex justify-content-center align-items-center display-1 text-secondary">♧</div>}</div></div></div><div className="col-lg-6"><div className="small text-uppercase text-primary fw-bold">{datos.categorias.find((item) => item.id === producto.categoria_id)?.nombre ?? 'Prenda'}</div><h1>{producto.nombre}</h1><p className="text-secondary">{producto.descripcion || 'Una prenda de Moda y Caprichos. Consulta los detalles con nuestro equipo.'}</p><hr /><div className="d-flex justify-content-between align-items-center gap-2"><span className="fw-bold fs-4">{precio == null ? 'Consultar precio' : `Bs ${precio.toFixed(2)}`}</span>{producto.destacado_live && <span className="badge text-bg-info">✦ Destacado Live</span>}</div><p><span className="badge text-bg-success">{seleccion ? producto.mostrar_cantidad ? `${reservable} disponible(s)` : reservable > 0 ? 'Disponible para consultar' : 'Consulta disponibilidad' : 'Variantes por configurar'}</span></p>{producto.variantes.length > 0 && <label className="form-label d-block">Talla y color<select className="form-select" value={seleccion?.id ?? ''} onChange={(event) => setVariante(event.target.value)}>{producto.variantes.map((item) => <option key={item.id} value={item.id}>{item.talla || item.color ? [item.talla, item.color].filter(Boolean).join(' · ') : item.nombre}</option>)}</select></label>}<label className="form-label d-block">Cantidad<input className="form-control" aria-label="Cantidad" type="number" min="1" max={reservable || 1} value={cantidad} onChange={(event) => setCantidad(Math.max(1, Number(event.target.value)))} /></label>{seleccion && <CompraRapida key={seleccion.id} productoId={producto.id} varianteId={seleccion.id} cantidad={cantidad} />}</div></div></main>
}
