import { useState } from 'react'
import { NegocioService } from '@/services/NegocioService'
import type { Reserva } from '@/models/modelos'
import { useDatos } from '@/utils/ProveedorDatos'
import { Boton, Estado, Mensaje, Titulo, Vacio } from '@/utils/Componentes'

export function MisReservas() {
  const { datos, usuario, guardar } = useDatos()
  const [mensaje, setMensaje] = useState('')
  const reservas = datos.reservas.filter((item) => item.cliente_id === usuario?.id).slice().reverse()
  const cancelar = async (reserva: Reserva) => { try { await guardar((actual) => NegocioService.cancelarReserva(actual, reserva.id), 'cancelar reserva', reserva.id); setMensaje('Reserva cancelada y disponibilidad liberada.') } catch (error) { setMensaje(error instanceof Error ? error.message : 'No se pudo cancelar la reserva.') } }
  return <><Titulo etiqueta="TUS SOLICITUDES" titulo="Mis reservas" descripcion="Una reserva es una solicitud y no equivale a una compra confirmada." />{mensaje && <Mensaje tipo={mensaje.startsWith('Reserva cancelada') ? 'ok' : 'error'}>{mensaje}</Mensaje>}{reservas.length ? <div className="card shadow-sm p-3 mb-3"><div className="table-responsive"><table className="table table-striped table-hover align-middle"><thead><tr><th>Reserva</th><th>Prenda</th><th>Variante</th><th>Unidades</th><th>Solicitada</th><th>Estado</th><th></th></tr></thead><tbody>{reservas.map((r) => { const producto = datos.productos.find((p) => p.id === r.producto_id); const variante = producto?.variantes.find((v) => v.id === r.variante_id); return <tr key={r.id}><td>{r.id.slice(0, 8)}</td><td>{producto?.nombre}</td><td>{variante?.nombre}</td><td>{r.cantidad}</td><td>{new Date(r.creada_en).toLocaleDateString('es-BO')}</td><td><Estado>{r.estado}</Estado></td><td>{['solicitada', 'aceptada'].includes(r.estado) && <Boton variante="peligro" className="btn-sm" onClick={() => cancelar(r)}>Cancelar</Boton>}</td></tr> })}</tbody></table></div></div> : <Vacio titulo="Aún no tienes reservas" detalle="Busca una prenda en el catálogo y solicita una reserva cuando haya disponibilidad." />}</>
}
