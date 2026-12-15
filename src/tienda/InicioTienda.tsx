import { Link } from 'react-router-dom'
import { useDatos } from '@/utils/ProveedorDatos'
import { Titulo, Vacio } from '@/utils/Componentes'
import { TarjetaProducto } from '@/productos/TarjetaProducto'
import type { Producto } from '@/productos/productos.model'

function ListaProductos({ productos }: { productos: Producto[] }) {
  return <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-3">{productos.map((producto) => <div className="col" key={producto.id}><TarjetaProducto producto={producto} /></div>)}</div>
}

export function InicioTienda() {
  const { datos } = useDatos()
  const destacados = datos.productos.filter((producto) => producto.publicado && producto.destacado_live).slice(0, 4)
  const publicados = datos.productos.filter((producto) => producto.publicado).slice(0, 4)
  return <>
    <section className="bg-light py-5"><div className="container"><div className="row align-items-center g-4"><div className="col-lg-6"><span className="badge text-bg-primary">MODA PARA SENTIRTE TÚ</span><h1 className="display-4 fw-semibold mt-3">Pequeños caprichos, <span className="text-primary">grandes momentos.</span></h1><p className="lead text-secondary">Descubre prendas seleccionadas con cariño y acompáñanos en nuestros Live para conocer las novedades de la tienda.</p><div className="d-flex flex-wrap gap-2 mt-4"><Link className="btn btn-primary" to="/tienda">Explorar prendas ↗</Link><a className="btn btn-outline-primary" href="#live">Ver novedades Live</a></div></div><div className="col-lg-6"><div className="card shadow-sm"><div className="card-body p-5"><span className="badge text-bg-danger">● MODA Y CAPRICHOS EN LIVE</span><h2 className="display-6 mt-4">Tu próximo favorito te está esperando.</h2><p className="text-secondary mb-0">Revisa disponibilidad y detalles en el catálogo.</p></div></div></div></div></div></section>
    <section className="py-5" id="novedades"><div className="container"><Titulo etiqueta="Hecho para descubrir" titulo="Recién llegadas" descripcion="Prendas publicadas por la tienda." accion={<Link to="/tienda" className="btn btn-outline-primary">Ver catálogo completo ↗</Link>} />{publicados.length ? <ListaProductos productos={publicados} /> : <Vacio titulo="Estamos preparando el catálogo" detalle="Pronto encontrarás aquí las prendas disponibles." />}</div></section>
    <section className="py-5 bg-light" id="live"><div className="container"><Titulo etiqueta="En directo" titulo="Favoritos del Live" descripcion="Productos que administración destacó para una transmisión." />{destacados.length ? <ListaProductos productos={destacados} /> : <Vacio titulo="Aún no hay destacados" detalle="Los productos seleccionados para Live aparecerán aquí." />}</div></section>
  </>
}
