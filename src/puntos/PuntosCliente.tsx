import { useState } from 'react'
import { crearId, fechaISO, type Canje } from '@/models/modelos'
import { useDatos } from '@/utils/ProveedorDatos'
import { Boton, Estado, Mensaje, Titulo, Vacio } from '@/utils/Componentes'
import { Stat } from '@/utils/compartidos'

export function PuntosCliente() {
  const { datos, usuario, guardar } = useDatos()
  const movimientos = datos.movimientos_puntos.filter((item) => item.cliente_id === usuario?.id).slice().reverse()
  const saldo = movimientos.reduce((suma, item) => suma + item.cantidad, 0)
  const prendas = datos.prendas_canje.filter((p) => p.publicada && p.disponible > 0)
  const canjes = datos.canjes.filter((item) => item.cliente_id === usuario?.id).slice().reverse()
  const [mensaje, setMensaje] = useState('')
  const solicitar = async (prendaId: string) => {
    const prenda = datos.prendas_canje.find((item) => item.id === prendaId)
    if (!prenda || saldo < prenda.costo_puntos) { setMensaje('No tienes puntos suficientes para esta solicitud.'); return }
    const canje: Canje = { id: crearId(), cliente_id: usuario!.id, prenda_id: prenda.id, puntos: prenda.costo_puntos, estado: 'solicitado', fecha: fechaISO() }
    try { await guardar((actual) => ({ ...actual, canjes: [...actual.canjes, canje] }), 'solicitar canje', prenda.id); setMensaje('Solicitud de canje enviada para revisión administrativa.') } catch { setMensaje('No se pudo registrar la solicitud.') }
  }
  return <><Titulo etiqueta="FIDELIZACIÓN" titulo="Puntos y canjes" descripcion="Consulta tu saldo, cada movimiento y las prendas disponibles." /><div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-3"><Stat titulo="Saldo calculado" valor={saldo} icono="✦" /><Stat titulo="Movimientos" valor={movimientos.length} icono="↕" /><Stat titulo="Solicitudes de canje" valor={canjes.length} icono="♡" /><Stat titulo="Prendas disponibles" valor={prendas.length} icono="♧" /></div>{mensaje && <Mensaje tipo={mensaje.startsWith('Solicitud') ? 'ok' : 'error'}>{mensaje}</Mensaje>}<div className="row row-cols-1 row-cols-lg-2 g-3"><div className="card shadow-sm p-3 mb-3"><h2>Prendas para canje</h2><p>Las solicitudes requieren aprobación administrativa.</p>{prendas.length ? prendas.map((prenda) => <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3" key={prenda.id}><span>{datos.productos.find((p) => p.id === prenda.producto_id)?.nombre} · {prenda.costo_puntos} puntos</span><Boton className="btn-sm" onClick={() => solicitar(prenda.id)}>Solicitar</Boton></div>) : <Vacio titulo="Sin prendas publicadas" detalle="Administración publicará aquí las opciones disponibles para canje." />}</div><div className="card shadow-sm p-3 mb-3"><h2>Historial de puntos</h2>{movimientos.length ? <div className="table-responsive"><table className="table table-striped table-hover align-middle"><thead><tr><th>Fecha</th><th>Movimiento</th><th>Referencia</th><th>Puntos</th></tr></thead><tbody>{movimientos.map((item) => <tr key={item.id}><td>{new Date(item.fecha).toLocaleDateString('es-BO')}</td><td>{item.tipo}</td><td>{item.referencia}</td><td>{item.cantidad > 0 ? '+' : ''}{item.cantidad}</td></tr>)}</tbody></table></div> : <Vacio titulo="Aún no hay movimientos" detalle="Los puntos se registran como movimientos vinculados a compras elegibles." />}</div></div><div className="card shadow-sm p-3 mb-3"><h2>Mis solicitudes</h2>{canjes.length ? canjes.map((c) => <p key={c.id}>{datos.productos.find((p) => p.id === datos.prendas_canje.find((r) => r.id === c.prenda_id)?.producto_id)?.nombre} · <Estado>{c.estado}</Estado></p>) : <p>No hay solicitudes de canje.</p>}</div></>
}