import { useState } from 'react'
import { useDatos } from '@/utils/ProveedorDatos'
import { Titulo, Vacio } from '@/utils/Componentes'
import { TarjetaProducto } from './TarjetaProducto'

export function Catalogo() {
  const { datos } = useDatos()
  const [busqueda, setBusqueda] = useState('')
  const [categoria, setCategoria] = useState('todas')
  const items = datos.productos.filter((producto) => producto.publicado && (categoria === 'todas' || producto.categoria_id === categoria) && `${producto.nombre} ${producto.descripcion}`.toLocaleLowerCase().includes(busqueda.toLocaleLowerCase()))
  return <main className="container py-4"><Titulo etiqueta="Descubre tu estilo" titulo="Catálogo de prendas" descripcion="Busca por nombre o explora nuestras categorías." />
    <div className="input-group mb-3"><span className="input-group-text">⌕</span><input className="form-control" value={busqueda} onChange={(event) => setBusqueda(event.target.value)} placeholder="Buscar prendas…" /></div>
    <div className="d-flex flex-wrap gap-2 mb-4"><button className={`btn btn-sm ${categoria === 'todas' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setCategoria('todas')}>Todas</button>{datos.categorias.map((item) => <button key={item.id} className={`btn btn-sm ${categoria === item.id ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setCategoria(item.id)}>{item.nombre}</button>)}</div>
    {items.length ? <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-3">{items.map((producto) => <div className="col" key={producto.id}><TarjetaProducto producto={producto} /></div>)}</div> : <Vacio titulo="No encontramos prendas" detalle="Prueba otra búsqueda o vuelve a consultar más adelante." />}
  </main>
}
