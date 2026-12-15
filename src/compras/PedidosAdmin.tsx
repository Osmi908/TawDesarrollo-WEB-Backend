import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Boton, Estado, Mensaje, Titulo, Vacio } from '@/utils/Componentes'
import { NegocioService } from '@/services/NegocioService'
import { fechaISO, type PropuestaEntrega } from '@/models/modelos'
import { useDatos } from '@/utils/ProveedorDatos'

export function PedidosAdmin() {
  const { datos, usuario, guardar } = useDatos()
  const [mensaje, setMensaje] = useState('')
  const [codigos, setCodigos] = useState<Record<string, string>>({})
  const compras = datos.compras.slice().reverse()

  const decidirPago = async (comprobanteId: string, aprobar: boolean) => {
    try {
      await guardar((actual) => aprobar ? NegocioService.confirmarPago(actual, comprobanteId, usuario!.id) : NegocioService.rechazarComprobante(actual, comprobanteId, 'Revisado por administración.'), aprobar ? 'confirmar pago desde pedidos' : 'rechazar pago desde pedidos', comprobanteId)
      setMensaje(aprobar ? 'Pago confirmado y compra actualizada.' : 'Comprobante rechazado.')
    } catch (error) { setMensaje(error instanceof Error ? error.message : 'No se pudo revisar el pago.') }
  }
  const confirmarEntrega = async (entrega: PropuestaEntrega) => {
    const codigo = crypto.randomUUID().replaceAll('-', '').slice(0, 10).toUpperCase()
    await guardar((actual) => ({ ...actual, entregas: actual.entregas.map((item) => item.id === entrega.id ? { ...item, estado: 'confirmada', codigo, historial: [...item.historial, { fecha: fechaISO(), actor: 'Administración', detalle: 'Modalidad confirmada y código único de entrega emitido.' }] } : item) }), 'confirmar entrega desde pedidos', entrega.id)
    setMensaje(`Entrega confirmada. Código de recepción: ${codigo}`)
  }
  const validarCodigo = async (entrega: PropuestaEntrega) => {
    if (!entrega.codigo || entrega.codigo !== codigos[entrega.id]?.trim().toUpperCase()) { setMensaje('El código ingresado no coincide.'); return }
    await guardar((actual) => ({ ...actual, entregas: actual.entregas.map((item) => item.id === entrega.id ? { ...item, estado: 'recibida', historial: [...item.historial, { fecha: fechaISO(), actor: 'Administración', detalle: 'Código de recepción validado.' }] } : item) }), 'validar recepción desde pedidos', entrega.id)
    setMensaje('Recepción confirmada correctamente.')
  }

  return <><Titulo etiqueta="PEDIDOS EN UN SOLO LUGAR" titulo="Pagos y entregas" descripcion="Revisa el comprobante, confirma el pago y coordina la entrega desde la misma tarjeta de compra." />{mensaje && <Mensaje tipo={mensaje.includes('no coincide') || mensaje.startsWith('No se pudo') ? 'error' : 'ok'}>{mensaje}</Mensaje>}
    {compras.length ? compras.map((compra) => {
      const cliente = datos.usuarios.find((item) => item.id === compra.cliente_id)
      const comprobante = datos.comprobantes.filter((item) => item.compra_id === compra.id).at(-1)
      const entrega = datos.entregas.filter((item) => item.compra_id === compra.id).at(-1)
      return <article className="card shadow-sm p-3 mb-3" key={compra.id}><div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3"><div><h2>{cliente?.nombre ?? 'Cliente'} · Pedido {compra.id.slice(0, 8)}</h2><p>{new Date(compra.creada_en).toLocaleString('es-BO')}</p></div><Estado>{compra.cancelada ? 'Cancelado' : compra.confirmada ? 'Compra confirmada' : 'Pendiente'}</Estado></div>
        <div className="row row-cols-1 row-cols-lg-2 g-3"><section><h3>Pago</h3>{comprobante ? <><p><Estado>{comprobante.estado}</Estado> · {comprobante.nombre_archivo}</p><p>{comprobante.nota || 'Sin nota'}</p>{comprobante.contenido && <a href={comprobante.contenido} download={comprobante.nombre_archivo}>Ver comprobante</a>}{comprobante.estado === 'pendiente_revision' && <div className="d-flex flex-wrap gap-2 mt-3"><Boton onClick={() => void decidirPago(comprobante.id, true)}>Confirmar pago</Boton><Boton variante="peligro" onClick={() => void decidirPago(comprobante.id, false)}>Rechazar comprobante</Boton></div>}</> : <p>El cliente aún no envía comprobante.</p>}</section>
          <section><h3>Entrega</h3>{entrega ? <><p><Estado>{entrega.estado}</Estado> · {entrega.modalidad.replace('_', ' ')}</p><p>{entrega.fecha || entrega.empresa || entrega.lugar || entrega.sucursal || 'Revisa los datos de coordinación'}</p>{['propuesta_cliente', 'cambio_propuesto'].includes(entrega.estado) && <Boton onClick={() => void confirmarEntrega(entrega)}>Confirmar coordinación</Boton>}{entrega.estado === 'confirmada' && <div className="d-flex flex-wrap gap-2 align-items-center"><input className="form-control" aria-label={`Código de entrega ${compra.id}`} value={codigos[entrega.id] ?? ''} onChange={(event) => setCodigos({ ...codigos, [entrega.id]: event.target.value })} placeholder="Código de recepción" /><Boton onClick={() => void validarCodigo(entrega)}>Validar recepción</Boton></div>}{entrega.estado === 'confirmada' && <small>Código emitido: {entrega.codigo}</small>}</> : <p>El cliente todavía no propone una entrega.</p>}<Link className="text-secondary small" to="/administracion/entregas">Ver historial y proponer cambios</Link></section></div>
      </article>
    }) : <div className="card shadow-sm p-3 mb-3"><Vacio titulo="Sin pedidos todavía" detalle="Las reservas convertidas en compra aparecerán aquí con su pago y coordinación de entrega." /></div>}
  </>
}
