import { useState, type FormEvent } from 'react'
import Swal from 'sweetalert2'
import { crearId, fechaISO, type ModalidadEntrega, type PropuestaEntrega } from '@/models/modelos'
import { useDatos } from '@/utils/ProveedorDatos'
import { Boton, Campo, Estado, Mensaje, Titulo, Vacio } from '@/utils/Componentes'
import { detalleEntrega, etiquetaModalidad } from '@/utils/compartidos'
import { alertaError, alertaExito, alertaValidacion } from '@/utils/alertas'
import { WhatsAppLink } from '@/utils/WhatsAppLink'

export function MisEntregas() {
  const { datos, usuario, guardar } = useDatos()
  const compras = datos.compras.filter((item) => item.cliente_id === usuario?.id)
  const [compraId, setCompraId] = useState(compras[0]?.id ?? '')
  const [modalidad, setModalidad] = useState<ModalidadEntrega>('encuentro')
  const [mensaje, setMensaje] = useState('')
  const entregas = datos.entregas.filter((item) => item.cliente_id === usuario?.id).slice().reverse()

  const guardarPunto = async (form: HTMLFormElement) => {
    const datosForm = new FormData(form)
    const punto = { id: crearId(), cliente_id: usuario!.id, nombre: String(datosForm.get('nombre_punto')), direccion: String(datosForm.get('direccion')), referencia: String(datosForm.get('referencia') ?? '') }
    await guardar((actual) => ({ ...actual, puntos_habituales: [...actual.puntos_habituales, punto] }), 'registrar punto habitual', punto.id)
    return punto.id
  }

  const proponer = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!compraId) { setMensaje('Selecciona una compra.'); void alertaValidacion('Selecciona una compra antes de enviar la propuesta.'); return }
    const form = event.currentTarget
    const data = new FormData(form)
    let puntoId = String(data.get('punto_habitual_id') || '')
    try {
      if (modalidad === 'punto_habitual' && data.get('nuevo_punto') === 'on') puntoId = await guardarPunto(form)
      const propuesta: PropuestaEntrega = { id: crearId(), compra_id: compraId, cliente_id: usuario!.id, modalidad, fecha: String(data.get('fecha') || '') || undefined, hora: String(data.get('hora') || '') || undefined, lugar: String(data.get('lugar') || '') || undefined, observaciones: String(data.get('observaciones') || '') || undefined, empresa: String(data.get('empresa') || '') || undefined, sucursal: String(data.get('sucursal') || '') || undefined, punto_habitual_id: puntoId || undefined, estado: 'propuesta_cliente', historial: [{ fecha: fechaISO(), actor: usuario!.nombre, detalle: 'Cliente envió propuesta de coordinación.' }] }
      await guardar((actual) => ({ ...actual, entregas: [...actual.entregas, propuesta] }), 'proponer coordinación de entrega', compraId)
      setMensaje('Propuesta registrada. Queda pendiente hasta que administración la confirme o proponga cambios.')
      form.reset()
      setModalidad('encuentro')
      setCompraId(compras.find((compra) => compra.id !== compraId)?.id ?? '')
      void alertaExito('Propuesta enviada', 'Administración revisará la coordinación. Podrás consultar su respuesta en esta lista.')
    } catch {
      setMensaje('No se pudo guardar la propuesta.')
      void alertaError('No se pudo enviar', 'La propuesta no quedó guardada. Inténtalo nuevamente.')
    }
  }

  const responderCambio = async (entrega: PropuestaEntrega, aceptar: boolean) => {
    if (!aceptar) {
      const confirmacion = await Swal.fire({ icon: 'question', title: '¿Denegar esta propuesta?', text: 'Administración podrá revisar nuevamente la coordinación.', showCancelButton: true, confirmButtonText: 'Sí, denegar', cancelButtonText: 'Volver', confirmButtonColor: '#e91e8b' })
      if (!confirmacion.isConfirmed) return
    }
    try {
      const codigo = aceptar ? crypto.randomUUID().replaceAll('-', '').slice(0, 10).toLocaleUpperCase() : undefined
      const detalle = aceptar ? `Cliente aceptó la contrapropuesta. Código de recepción: ${codigo}.` : 'Cliente denegó la contrapropuesta; requiere nueva coordinación.'
      await guardar((actual) => ({ ...actual, entregas: actual.entregas.map((item) => item.id === entrega.id ? { ...item, estado: aceptar ? 'confirmada' : 'propuesta_cliente', codigo, historial: [...item.historial, { fecha: fechaISO(), actor: usuario!.nombre, detalle }] } : item) }), aceptar ? 'aceptar contrapropuesta de entrega' : 'denegar contrapropuesta de entrega', entrega.id)
      void alertaExito(aceptar ? 'Coordinación aceptada' : 'Respuesta enviada', aceptar ? `La entrega quedó confirmada. Tu código de recepción es ${codigo}.` : 'Administración recibió tu respuesta y podrá proponer otra coordinación.')
    } catch {
      void alertaError('No se pudo guardar', 'No se pudo registrar tu respuesta. Inténtalo nuevamente.')
    }
  }

  return <>
    <Titulo etiqueta="COORDINACIÓN" titulo="Entregas y recojos" descripcion="Elige una modalidad y revisa aquí las respuestas de administración." />
    {mensaje && <Mensaje tipo={mensaje.startsWith('Propuesta') ? 'ok' : 'error'}>{mensaje}</Mensaje>}
    <div className="card shadow-sm p-3 mb-3"><form onSubmit={proponer}><div className="row g-3">
      <label className="mb-3 col-12"><span>Compra</span><select className="form-select" value={compraId} onChange={(e) => setCompraId(e.target.value)} required><option value="">Seleccionar compra</option>{compras.map((c) => <option key={c.id} value={c.id}>Compra {c.id.slice(0, 8)}</option>)}</select></label>
      <label className="mb-3 col-12"><span>Modalidad de entrega</span><select className="form-select" value={modalidad} onChange={(e) => setModalidad(e.target.value as ModalidadEntrega)}><option value="encuentro">A. Encuentro presencial coordinado</option><option value="paqueteria">B. Paquetería de confianza</option><option value="punto_habitual">C. Punto habitual de entrega</option></select></label>
      {modalidad === 'encuentro' && <><Campo etiqueta="Fecha propuesta" name="fecha" type="date" required /><Campo etiqueta="Hora propuesta" name="hora" type="time" required /><Campo etiqueta="Lugar de encuentro" name="lugar" placeholder="Indica el lugar" required /><label className="mb-3 col-12"><span>Observaciones</span><textarea className="form-control" name="observaciones" placeholder="Detalles adicionales" /></label></>}
      {modalidad === 'paqueteria' && <><Campo etiqueta="Empresa de paquetería" name="empresa" placeholder="Empresa de confianza" required /><Campo etiqueta="Sucursal" name="sucursal" placeholder="Sucursal elegida" required /><label className="mb-3 col-12"><span>Observaciones</span><textarea className="form-control" name="observaciones" placeholder="Datos para coordinar" /></label></>}
      {modalidad === 'punto_habitual' && <><label className="mb-3 col-12"><span>Punto habitual registrado</span><select className="form-select" name="punto_habitual_id"><option value="">Seleccionar o registrar nuevo</option>{datos.puntos_habituales.filter((p) => p.cliente_id === usuario?.id).map((p) => <option value={p.id} key={p.id}>{p.nombre} · {p.direccion}</option>)}</select></label><label className="form-check mb-3 col-12"><input className="form-check-input" type="checkbox" name="nuevo_punto" /> <span className="form-check-label">Registrar un nuevo punto</span></label><Campo etiqueta="Nombre del punto (si registras nuevo)" name="nombre_punto" /><Campo etiqueta="Dirección" name="direccion" /><Campo etiqueta="Referencia" name="referencia" /></>}
    </div><div className="d-flex flex-wrap gap-2 mt-3"><Boton type="submit">Enviar propuesta</Boton></div></form></div>
    <div className="card shadow-sm p-3 mb-3"><div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3"><h2>Historial de coordinación</h2></div>{entregas.length ? <div className="table-responsive"><table className="table table-striped table-hover align-middle"><thead><tr><th>Compra</th><th>Modalidad</th><th>Datos</th><th>Situación</th><th>Código</th><th>Acciones</th></tr></thead><tbody>{entregas.map((e) => <tr key={e.id}><td>{e.compra_id.slice(0, 8)}</td><td>{etiquetaModalidad(e.modalidad)}</td><td>{detalleEntrega(e, datos)}</td><td><Estado>{e.estado}</Estado><small>{e.historial.map((h) => h.detalle).join(' · ')}</small></td><td>{e.codigo ?? '—'}</td><td><div className="d-flex flex-wrap align-items-center gap-2">{e.estado === 'cambio_propuesto' && <><Boton className="btn-sm" onClick={() => void responderCambio(e, true)}>Aceptar cambio</Boton><Boton variante="peligro" className="btn-sm" onClick={() => void responderCambio(e, false)}>Denegar</Boton></>}<WhatsAppLink className="btn btn-outline-primary btn-sm" mensaje={`Hola, necesito coordinar la entrega de mi compra ${e.compra_id.slice(0, 8)}. Modalidad: ${etiquetaModalidad(e.modalidad)}. ${detalleEntrega(e, datos)}. Estado: ${e.estado}.`} children="WhatsApp" /></div></td></tr>)}</tbody></table></div> : <Vacio titulo="Sin coordinaciones todavía" detalle="Tus propuestas, contrapropuestas y confirmaciones aparecerán aquí." />}</div>
  </>
}
