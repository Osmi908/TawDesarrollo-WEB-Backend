import { useState, type FormEvent } from 'react'
import { NegocioService } from '@/services/NegocioService'
import { crearId, fechaISO, type Categoria, type MovimientoInventario, type Producto, type Variante } from '@/models/modelos'
import { useDatos } from '@/utils/ProveedorDatos'
import { api } from '@/api/api'
import { endpoints } from '@/api/endpoints'
import { Mensaje, Titulo, Vacio } from '@/utils/Componentes'
import { alertaError, alertaExito, alertaValidacion } from '@/utils/alertas'
import type { productoEntradaDTO, varianteSurtidoDTO } from './productos.model'
import { patrones } from '@/utils/validaciones'

const filaVacia = (): varianteSurtidoDTO => ({ talla: '', color: '', cantidad: 0 })
const formularioVacio: productoEntradaDTO = { nombre: '', categoria_id: '', descripcion: '', imagen: '', precio_compra: '', precio_venta: '', surtido: [filaVacia()] }

export function FormularioProductos() {
  const { datos, usuario, guardar } = useDatos()
  const [productoId, setProductoId] = useState('')
  const [valores, setValores] = useState<productoEntradaDTO>(formularioVacio)
  const [mensaje, setMensaje] = useState('')
  const producto = datos.productos.find((item) => item.id === productoId)

  const cambiarCampo = (campo: keyof Omit<productoEntradaDTO, 'surtido'>, valor: string) => setValores((actual) => ({ ...actual, [campo]: valor }))
  const seleccionarProducto = (id: string) => {
    setProductoId(id)
    const item = datos.productos.find((productoActual) => productoActual.id === id)
    setValores(item ? { nombre: item.nombre, categoria_id: item.categoria_id, descripcion: item.descripcion, imagen: item.imagen ?? '', precio_compra: item.variantes[0]?.precio_compra ?? '', precio_venta: item.variantes[0]?.precio_venta ?? '', surtido: item.variantes.map((variante) => ({ talla: variante.talla ?? '', color: variante.color ?? '', cantidad: 0 })) } : formularioVacio)
  }

  const guardarProducto = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!valores.nombre.trim()) { void alertaValidacion('Escribe el nombre de la prenda.'); return }
    if (!patrones.nombre.test(valores.nombre.trim())) { void alertaValidacion('El nombre debe tener entre 2 y 80 caracteres y usar letras, espacios, punto, apóstrofo o guion.'); return }
    if (valores.imagen.trim() && !patrones.url.test(valores.imagen.trim())) { void alertaValidacion('La imagen debe tener una URL que empiece con http:// o https://.'); return }
    if (!datos.categorias.some((item) => item.id === valores.categoria_id)) { void alertaValidacion('Selecciona una categoría válida.'); return }
    if (valores.precio_compra === '' || Number(valores.precio_compra) < 0 || valores.precio_venta === '' || Number(valores.precio_venta) < 0) { void alertaValidacion('Escribe un precio de compra y uno de venta válidos.'); return }
    if (!valores.surtido.some((fila) => Number(fila.cantidad) > 0)) { void alertaValidacion('Agrega al menos una combinación con unidades recibidas.'); return }
    const combinaciones = valores.surtido.map((fila) => `${fila.talla.trim().toLocaleLowerCase()}|${fila.color.trim().toLocaleLowerCase()}`)
    if (new Set(combinaciones).size !== combinaciones.length) { void alertaValidacion('Hay combinaciones de talla y color repetidas. Unifica sus cantidades en una sola fila.'); return }
    try {
      const productoBase: Producto = { id: producto?.id ?? crearId(), nombre: valores.nombre.trim(), categoria_id: valores.categoria_id, descripcion: valores.descripcion, imagen: valores.imagen || undefined, publicado: producto?.publicado ?? true, mostrar_cantidad: producto?.mostrar_cantidad ?? false, destacado_live: producto?.destacado_live ?? false, variantes: producto?.variantes ?? [] }
      const variantes: Variante[] = [...productoBase.variantes]
      for (const fila of valores.surtido) {
        if (fila.cantidad === 0 && !fila.talla.trim() && !fila.color.trim()) continue
        const talla = fila.talla.trim() || undefined
        const color = fila.color.trim() || undefined
        const existente = variantes.find((item) => item.talla === talla && item.color === color)
        if (existente) { existente.existencia_fisica += Number(fila.cantidad); existente.precio_compra = Number(valores.precio_compra); existente.precio_venta = Number(valores.precio_venta) }
        else variantes.push({ id: crearId(), nombre: [talla, color].filter(Boolean).join(' / ') || 'General', talla, color, precio_compra: Number(valores.precio_compra), precio_venta: Number(valores.precio_venta), existencia_fisica: Number(fila.cantidad), disponibilidad_live: 0 })
      }
      const movimientos: MovimientoInventario[] = valores.surtido.filter((fila) => Number(fila.cantidad) > 0).map((fila) => {
        const variante = variantes.find((item) => item.talla === (fila.talla.trim() || undefined) && item.color === (fila.color.trim() || undefined))!
        return { id: crearId(), producto_id: productoBase.id, variante_id: variante.id, tipo: 'entrada', cantidad: Number(fila.cantidad), motivo: 'Entrada por compra surtida', fecha: fechaISO(), actor_id: usuario!.id }
      })
      if(import.meta.env.VITE_API_URL){
        const registros=(await api.get<Array<{id:string}>>(`${endpoints.productos}?todos=true`)).data
        const body={id:productoBase.id,nombre:productoBase.nombre,descripcion:productoBase.descripcion,categoria:datos.categorias.find(item=>item.id===productoBase.categoria_id)?.nombre??'',precio:Number(valores.precio_venta),stock:variantes.reduce((total,item)=>total+item.existencia_fisica,0)}
        if(registros.some(item=>item.id===productoBase.id))await api.put(`${endpoints.productos}/${productoBase.id}`,body)
        else await api.post(endpoints.productos,body)
      }
      await guardar((actual) => { const actualizado = NegocioService.actualizarProducto(actual, { ...productoBase, variantes }); return { ...actualizado, movimientos_inventario: [...actual.movimientos_inventario, ...movimientos] } }, 'registrar prenda y compra surtida', productoBase.id)
      setMensaje('Prenda y cantidades guardadas. El mismo costo se aplicó a todas las variantes de esta entrada.')
      setProductoId('')
      setValores(formularioVacio)
      void alertaExito('Producto guardado', 'La prenda y las cantidades recibidas quedaron registradas.')
    } catch (error) { const texto = error instanceof Error ? error.message : 'No se pudo guardar la prenda.'; setMensaje(texto); void alertaError('No se pudo guardar', texto) }
  }

  const crearCategoria = async () => {
    const nombre = window.prompt('Nombre de la categoría')?.trim()
    if (!nombre) return
    const categoria: Categoria = { id: crearId(), nombre }
    try { await guardar((actual) => ({ ...actual, categorias: [...actual.categorias, categoria] }), 'crear categoría', categoria.id); void alertaExito('Categoría creada', `Se agregó “${nombre}”.`) }
    catch { void alertaError('No se pudo crear', 'La categoría no quedó guardada. Inténtalo nuevamente.') }
  }

  const darDeBaja=async(item:Producto)=>{if(!window.confirm(`¿Dar de baja “${item.nombre}”? El registro se conservará para auditoría.`))return;try{if(import.meta.env.VITE_API_URL)await api.delete(`${endpoints.productos}/${item.id}`);await guardar(actual=>({...actual,productos:actual.productos.map(productoActual=>productoActual.id===item.id?{...productoActual,publicado:false}:productoActual)}),'baja lógica de producto',item.id);void alertaExito('Producto dado de baja','El registro permanece en el sistema y ya no aparece en el catálogo.')}catch(e){const texto=errorHttp(e,'No se pudo dar de baja el producto.');void alertaError('No se pudo dar de baja',texto)}}

  const actualizarFila = (indice: number, campo: keyof varianteSurtidoDTO, valor: string) => setValores((actual) => ({ ...actual, surtido: actual.surtido.map((fila, posicion) => posicion === indice ? { ...fila, [campo]: campo === 'cantidad' ? Number(valor) : valor } : fila) }))

  return <>
    <Titulo etiqueta="CATÁLOGO E INVENTARIO" titulo="Prendas y compras surtidas" descripcion="Registra una prenda y sus tallas, colores y cantidades recibidas." />
    {mensaje && <Mensaje tipo="ok">{mensaje}</Mensaje>}
    <div className="row g-3"><div className="col-lg-8"><section className="card shadow-sm mb-3"><div className="card-body"><div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3"><h2 className="h4 mb-0">{producto ? `Nueva entrada · ${producto.nombre}` : 'Registrar prenda y entrada'}</h2><button className="btn btn-outline-secondary" type="button" onClick={() => seleccionarProducto('')}>Nueva prenda</button></div>
      <form onSubmit={guardarProducto}><div className="row g-3">
        <div className="col-md-6"><label className="form-label w-100">Nombre de la prenda<input className="form-control" value={valores.nombre} onChange={(e) => cambiarCampo('nombre', e.target.value)} required placeholder="Ej. Blusa estampada" /></label></div>
        <div className="col-md-6"><label className="form-label w-100">Categoría<select className="form-select" value={valores.categoria_id} onChange={(e) => cambiarCampo('categoria_id', e.target.value)} required><option value="">Seleccionar categoría</option>{datos.categorias.map((item) => <option key={item.id} value={item.id}>{item.nombre}</option>)}</select></label></div>
        <div className="col-md-6"><label className="form-label w-100">Precio de compra por unidad (Bs)<input className="form-control" type="number" min="0" step="0.01" value={valores.precio_compra} onChange={(e) => cambiarCampo('precio_compra', e.target.value)} required /></label><small className="text-secondary">Un mismo costo para este surtido.</small></div>
        <div className="col-md-6"><label className="form-label w-100">Precio de venta (Bs)<input className="form-control" type="number" min="0" step="0.01" value={valores.precio_venta} onChange={(e) => cambiarCampo('precio_venta', e.target.value)} required /></label></div>
        <div className="col-md-6"><label className="form-label w-100">Descripción<input className="form-control" value={valores.descripcion} onChange={(e) => cambiarCampo('descripcion', e.target.value)} /></label></div>
        <div className="col-md-6"><label className="form-label w-100">URL de imagen (opcional)<input className="form-control" value={valores.imagen} onChange={(e) => cambiarCampo('imagen', e.target.value)} placeholder="https://…" /></label></div>
      </div><h3 className="h6 mt-4">Tallas, colores y cantidades recibidas</h3><p className="text-secondary small">Agrega una fila por combinación. Deja talla y color vacíos para una prenda general.</p>
      {valores.surtido.map((fila, indice) => <div className="row g-2 align-items-end mb-2" key={indice}><div className="col-sm-4"><label className="form-label w-100">Talla<input className="form-control" value={fila.talla} onChange={(e) => actualizarFila(indice, 'talla', e.target.value)} placeholder="S, M, 38…" /></label></div><div className="col-sm-4"><label className="form-label w-100">Color<input className="form-control" value={fila.color} onChange={(e) => actualizarFila(indice, 'color', e.target.value)} placeholder="Negro, azul…" /></label></div><div className="col-sm-3"><label className="form-label w-100">Unidades<input className="form-control" type="number" min="0" step="1" value={fila.cantidad} onChange={(e) => actualizarFila(indice, 'cantidad', e.target.value)} /></label></div><div className="col-sm-1"><button className="btn btn-outline-danger mb-3" type="button" aria-label="Quitar combinación" disabled={valores.surtido.length === 1} onClick={() => setValores((actual) => ({ ...actual, surtido: actual.surtido.filter((_, posicion) => posicion !== indice) }))}>×</button></div></div>)}
      <div className="d-flex flex-wrap gap-2 mt-3"><button className="btn btn-outline-primary" type="button" onClick={() => setValores((actual) => ({ ...actual, surtido: [...actual.surtido, filaVacia()] }))}>＋ Agregar talla o color</button><button className="btn btn-primary" type="submit">Guardar producto y entrada</button></div></form>
    </div></section></div><div className="col-lg-4"><section className="card shadow-sm mb-3"><div className="card-body"><h2 className="h4">Categorías</h2><button className="btn btn-outline-primary btn-sm" onClick={() => void crearCategoria()}>＋ Crear categoría</button><ul className="list-group list-group-flush mt-3">{datos.categorias.map((item) => <li className="list-group-item" key={item.id}>{item.nombre}</li>)}</ul></div></section></div></div>
    <section className="card shadow-sm mt-3"><div className="card-body"><h2 className="h4">Productos registrados</h2>{datos.productos.length ? <div className="table-responsive"><table className="table table-striped align-middle"><thead><tr><th>Prenda</th><th>Categoría</th><th>Combinaciones</th><th>Unidades físicas</th><th>Estado</th><th></th></tr></thead><tbody>{datos.productos.map((item) => <tr key={item.id}><td>{item.nombre}</td><td>{datos.categorias.find((categoria) => categoria.id === item.categoria_id)?.nombre}</td><td>{item.variantes.length}</td><td>{item.variantes.reduce((total, variante) => total + variante.existencia_fisica, 0)}</td><td>{item.publicado?'Activo':'Baja lógica'}</td><td><div className="d-flex flex-wrap gap-2"><button className="btn btn-sm btn-outline-primary" onClick={() => seleccionarProducto(item.id)}>Registrar entrada</button>{item.publicado&&<button className="btn btn-sm btn-outline-danger" onClick={()=>void darDeBaja(item)}>Dar de baja</button>}</div></td></tr>)}</tbody></table></div> : <Vacio titulo="No hay prendas todavía" detalle="Registra una categoría y crea tu primera entrada surtida." />}</div></section>
  </>
}

function errorHttp(error:unknown,alternativa:string){if(typeof error==='object'&&error!==null&&'response'in error){const message=(error as {response?:{data?:{message?:string|string[]}}}).response?.data?.message;if(Array.isArray(message))return message.join(' ');if(message)return message}return error instanceof Error?error.message:alternativa}
