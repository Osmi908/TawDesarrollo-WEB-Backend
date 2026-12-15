import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { NegocioService } from '@/services/NegocioService'
import { crearId, fechaISO, type ModalidadEntrega, type PropuestaEntrega, type Reserva } from '@/models/modelos'
import { useDatos } from '@/utils/ProveedorDatos'
import { Boton, Mensaje } from '@/utils/Componentes'
import type { crearCompraDTO, comprobantePagoDTO } from './compras.model'
import type { propuestaEntregaDTO } from '@/entregas/entregas.model'
import type { crearReservaDTO } from '@/reservas/reservas.model'
import { alertaError, alertaExito, alertaValidacion } from '@/utils/alertas'
import { IndicadorPasos } from './IndicadorPasos'

export function CompraRapida({ productoId, varianteId, cantidad }: { productoId: string; varianteId: string; cantidad: number }) {
  const { datos, usuario, guardar } = useDatos()
  const [compraId, setCompraId] = useState('')
  const [modalidad, setModalidad] = useState<ModalidadEntrega>('encuentro')
  const [mensaje, setMensaje] = useState('')
  const [completada, setCompletada] = useState(false)

  const reservarYComprar = async () => {
    if (!usuario || usuario.rol !== 'cliente') { void alertaValidacion('Inicia sesión como cliente para continuar.'); return }
    try {
      const solicitudReserva: crearReservaDTO = { producto_id: productoId, variante_id: varianteId, cantidad }
      const reservado = NegocioService.reservar(datos, usuario.id, solicitudReserva.producto_id, solicitudReserva.variante_id, solicitudReserva.cantidad)
      const reserva = reservado.reservas.at(-1) as Reserva
      const solicitudCompra: crearCompraDTO = { reserva_id: reserva.id }
      const comprado = NegocioService.crearCompraDesdeReserva(reservado, { ...reserva, id: solicitudCompra.reserva_id })
      const compra = comprado.compras.at(-1)!
      await guardar(() => comprado, 'crear reserva y comenzar compra', compra.id)
      setCompraId(compra.id)
      setMensaje('Reserva registrada. Adjunta tu comprobante y elige la entrega en este mismo paso.')
      void alertaExito('Reserva registrada', 'Paso 1 de 3 completado. Continúa con tu comprobante de pago.')
    } catch (error) { const texto = error instanceof Error ? error.message : 'No se pudo crear la reserva.'; setMensaje(texto); void alertaError('No se pudo reservar', texto) }
  }

  const pagarYCoordinar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const campos = new FormData(form)
    const archivo = (form.elements.namedItem('comprobante') as HTMLInputElement).files?.[0]
    if (!archivo) { void alertaValidacion('Adjunta el comprobante de pago para continuar.'); return }
    if (archivo.size > 5 * 1024 * 1024) { void alertaValidacion('El archivo no debe superar 5 MB.'); return }
    if (!['application/pdf', 'image/jpeg', 'image/png', 'image/webp'].includes(archivo.type)) { void alertaValidacion('El comprobante debe ser una imagen JPG, PNG, WEBP o un archivo PDF.'); return }
    const requeridosPorModalidad: Record<ModalidadEntrega, string[]> = { encuentro: ['fecha', 'hora', 'lugar'], paqueteria: ['empresa', 'sucursal'], punto_habitual: ['nombre_punto', 'direccion'] }
    const faltante = requeridosPorModalidad[modalidad].find((nombre) => !String(campos.get(nombre) ?? '').trim())
    if (faltante) { void alertaValidacion('Completa los datos requeridos para coordinar la modalidad de entrega seleccionada.'); return }
    try {
      const contenido = await new Promise<string>((resolve, reject) => { const lector = new FileReader(); lector.onload = () => resolve(String(lector.result)); lector.onerror = () => reject(lector.error); lector.readAsDataURL(archivo) })
      const comprobanteDTO: comprobantePagoDTO = { compra_id: compraId, nombre_archivo: archivo.name, contenido, nota: String(campos.get('nota') || '') || undefined }
      const comprobante = { id: crearId(), ...comprobanteDTO, cliente_id: usuario!.id, recibido_en: fechaISO(), estado: 'pendiente_revision' as const }
      const punto = modalidad === 'punto_habitual' ? { id: crearId(), cliente_id: usuario!.id, nombre: String(campos.get('nombre_punto') || 'Punto habitual'), direccion: String(campos.get('direccion') || ''), referencia: String(campos.get('referencia') || '') } : undefined
      const entregaDTO: propuestaEntregaDTO = { compra_id: compraId, modalidad, fecha: String(campos.get('fecha') || '') || undefined, hora: String(campos.get('hora') || '') || undefined, lugar: String(campos.get('lugar') || '') || undefined, empresa: String(campos.get('empresa') || '') || undefined, sucursal: String(campos.get('sucursal') || '') || undefined, punto_habitual_id: punto?.id, observaciones: String(campos.get('observaciones') || '') || undefined }
      const entrega: PropuestaEntrega = { id: crearId(), ...entregaDTO, cliente_id: usuario!.id, estado: 'propuesta_cliente', historial: [{ fecha: fechaISO(), actor: usuario!.nombre, detalle: 'Comprobante enviado y cliente propuso una modalidad de entrega.' }] }
      await guardar((actual) => ({ ...actual, comprobantes: [...actual.comprobantes, comprobante], entregas: [...actual.entregas, entrega], puntos_habituales: punto ? [...actual.puntos_habituales, punto] : actual.puntos_habituales }), 'enviar comprobante y coordinar entrega', compraId)
      setMensaje('Comprobante enviado a revisión y propuesta de entrega registrada. Administración confirmará ambos pasos.')
      setCompraId('')
      setCompletada(true)
      form.reset()
      setModalidad('encuentro')
      void alertaExito('Solicitud completada', 'Paso 3 de 3: enviamos el comprobante a revisión y registramos tu propuesta de entrega.')
    } catch { setMensaje('No se pudo guardar el comprobante y la coordinación. Inténtalo nuevamente.'); void alertaError('No se pudo completar', 'No se guardó el comprobante ni la propuesta. Revisa los datos e inténtalo nuevamente.') }
  }

  if (!usuario) return <div className="my-3"><Link className="btn btn-primary" to="/acceso">Ingresar para reservar</Link></div>
  if (usuario.rol !== 'cliente') return <p className="text-secondary small">Inicia sesión con una cuenta de cliente para reservar esta prenda.</p>
  if (completada) return <div className="my-3"><IndicadorPasos actual={4} /><Mensaje tipo="ok">{mensaje}</Mensaje><Link className="btn btn-outline-primary" to="/cliente/compras">Ver mis compras</Link></div>
  if (!compraId) return <div className="my-3"><IndicadorPasos actual={1} /><p>Al continuar, reservaremos la variante seleccionada y crearemos tu compra.</p><Boton onClick={() => void reservarYComprar()}>Paso 1 · Reservar y continuar</Boton>{mensaje && <Mensaje tipo="error">{mensaje}</Mensaje>}</div>
  return <section className="card shadow-sm p-3 mb-3 my-3"><IndicadorPasos actual={2} /><div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3"><div><h2>Paso 2 · Comprobante de pago</h2><p>Compra {compraId.slice(0, 8)} · Después coordinarás la entrega en el paso 3.</p></div></div><p>{datos.instrucciones_pago || 'Solicita a administración las instrucciones de pago antes de transferir.'}</p>{mensaje && <Mensaje tipo="error">{mensaje}</Mensaje>}<form onSubmit={pagarYCoordinar}><div className="row g-3"><label className="mb-3 col-12"><span>Comprobante de pago (imagen o PDF, máximo 5 MB)</span><input className="form-control" name="comprobante" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" required /></label><label className="mb-3 col-12"><span>Paso 3 · ¿Cómo prefieres recibir tu pedido?</span><select className="form-select" value={modalidad} onChange={(e) => setModalidad(e.target.value as ModalidadEntrega)}><option value="encuentro">Encuentro coordinado</option><option value="paqueteria">Paquetería de confianza</option><option value="punto_habitual">Punto habitual</option></select></label>
      {modalidad === 'encuentro' && <><label className="mb-3"><span>Fecha propuesta</span><input className="form-control" type="date" name="fecha" required /></label><label className="mb-3"><span>Hora propuesta</span><input className="form-control" type="time" name="hora" required /></label><label className="mb-3 col-12"><span>Lugar</span><input className="form-control" name="lugar" placeholder="Lugar de encuentro" required /></label></>}
      {modalidad === 'paqueteria' && <><label className="mb-3"><span>Empresa</span><input className="form-control" name="empresa" required /></label><label className="mb-3"><span>Sucursal</span><input className="form-control" name="sucursal" required /></label></>}
      {modalidad === 'punto_habitual' && <><label className="mb-3"><span>Nombre del punto</span><input className="form-control" name="nombre_punto" placeholder="Casa, trabajo…" required /></label><label className="mb-3"><span>Dirección</span><input className="form-control" name="direccion" required /></label><label className="mb-3 col-12"><span>Referencia</span><input className="form-control" name="referencia" /></label></>}
      <label className="mb-3 col-12"><span>Nota para administración (opcional)</span><textarea className="form-control" name="observaciones" /></label></div><div className="d-flex flex-wrap gap-2 mt-3"><Boton type="submit">Enviar pago y propuesta de entrega</Boton></div></form></section>
}
