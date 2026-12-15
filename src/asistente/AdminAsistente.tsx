import { useState } from 'react'
import { AsistenteSimulado } from '@/asistente/AsistenteSimulado'
import { crearId, fechaISO } from '@/models/modelos'
import { useDatos } from '@/utils/ProveedorDatos'
import { Boton, Mensaje, Titulo, Vacio } from '@/utils/Componentes'

export function AdminAsistente() {
  const { datos, guardar } = useDatos()
  const [seleccion, setSeleccion] = useState('')
  const [mensaje, setMensaje] = useState('')
  const grupos = [...new Set(datos.mensajes_ia.map((item) => item.conversacion_id))]
  const conversacion = seleccion || grupos[0] || ''
  const mensajes = datos.mensajes_ia.filter((item) => item.conversacion_id === conversacion)
  const ultimaConsulta = mensajes.filter((m) => m.actor === 'cliente').at(-1)?.texto ?? ''
  const generar = async () => { if (!ultimaConsulta) { setMensaje('Esta conversación no tiene una consulta para responder.'); return } const resultado = await new AsistenteSimulado().responder(ultimaConsulta, datos, 'administrador'); const sugerencia = { id: crearId(), conversacion_id: conversacion, actor: 'asistente' as const, texto: resultado, tipo: 'sugerencia' as const, fecha: fechaISO() }; await guardar((actual) => ({ ...actual, mensajes_ia: [...actual.mensajes_ia, sugerencia] }), 'generar respuesta sugerida por IA', conversacion); setMensaje('Sugerencia generada y registrada. No se envió a ningún canal externo.') }
  const derivar = async () => { const item = { id: crearId(), conversacion_id: conversacion, actor: 'administrador' as const, texto: 'Conversación asignada para intervención humana.', tipo: 'derivacion' as const, fecha: fechaISO() }; await guardar((actual) => ({ ...actual, mensajes_ia: [...actual.mensajes_ia, item] }), 'derivar conversación IA', conversacion); setMensaje('Derivación registrada.') }
  return <><Titulo etiqueta="ATENCIÓN ASISTIDA" titulo="Asistente IA administrativo" descripcion="Consulta conversaciones, genera borradores y deriva casos. Las sugerencias no se envían automáticamente." />{mensaje && <Mensaje tipo="info">{mensaje}</Mensaje>}<div className="row row-cols-1 row-cols-lg-2 g-3"><div className="col"><section className="card p-3 h-100"><h2 className="h4">Conversaciones</h2>{grupos.length ? grupos.map((id) => <button className={`btn btn-light text-start w-100 mb-2 ${id === conversacion ? 'active' : ''}`} key={id} onClick={() => setSeleccion(id)}><strong className="d-block">{datos.usuarios.find((u) => id === `cliente-${u.id}`)?.nombre ?? id}</strong><small className="text-secondary">{datos.mensajes_ia.filter((m) => m.conversacion_id === id).at(-1)?.texto.slice(0, 75)}</small></button>) : <Vacio titulo="Sin conversaciones registradas" detalle="Las consultas de asistentes aparecerán aquí." />}</section></div><div className="col"><section className="card p-3 h-100"><div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3"><h2 className="h4">Historial</h2><span className="badge text-bg-info">✧ Solo sugerencias</span></div>{conversacion && <><div className="border rounded p-3 mb-3">{mensajes.map((m) => <div key={m.id} className={`border rounded p-3 mb-2 ${m.actor === 'cliente' ? 'bg-primary-subtle' : ''}`}>{m.texto}<small className="d-block text-secondary">{m.actor} · {m.tipo} · {new Date(m.fecha).toLocaleString('es-BO')}</small></div>)}</div><div className="d-flex flex-wrap gap-2 mt-3"><Boton variante="secundario" onClick={() => void derivar()}>Derivar a administrador</Boton><Boton onClick={() => void generar()}>Generar respuesta sugerida</Boton></div></>}</section></div></div></>
}
