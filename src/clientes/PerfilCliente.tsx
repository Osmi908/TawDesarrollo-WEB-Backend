import { useState, type FormEvent } from 'react'
import { useDatos } from '@/utils/ProveedorDatos'
import { Boton, Campo, Mensaje, Titulo } from '@/utils/Componentes'
import type { actualizarPerfilClienteDTO } from './clientes.model'

export function PerfilCliente() {
  const { usuario, guardar, ingresar } = useDatos()
  const [mensaje, setMensaje] = useState('')
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const form = new FormData(event.currentTarget)
    const cambios: actualizarPerfilClienteDTO = { nombre: String(form.get('nombre') ?? '').trim(), telefono: String(form.get('telefono') ?? '').trim() }
    if (!cambios.nombre) { setMensaje('Ingresa tu nombre.'); return }
    const nuevo = { ...usuario!, ...cambios }
    try { await guardar((actual) => ({ ...actual, usuarios: actual.usuarios.map((item) => item.id === usuario?.id ? nuevo : item) }), 'actualizar perfil', 'usuarios'); ingresar(nuevo); setMensaje('Perfil guardado en este dispositivo.') } catch { setMensaje('No se pudo guardar el perfil.') }
  }
  return <><Titulo etiqueta="MI CUENTA" titulo="Mi perfil" descripcion="Mantén actualizada la información de tu cuenta." /><div className="row"><div className="col-lg-8"><section className="card p-3"><form onSubmit={submit}><div className="row g-3"><Campo etiqueta="Nombre completo" name="nombre" defaultValue={usuario?.nombre} required /><Campo etiqueta="Correo electrónico" type="email" value={usuario?.correo} disabled /><Campo etiqueta="Teléfono" name="telefono" defaultValue={usuario?.telefono} placeholder="Opcional" /><label className="form-label col-md-6">Cuenta<input className="form-control" value="Cliente registrado" disabled /></label></div>{mensaje && <Mensaje tipo={mensaje.startsWith('Perfil') ? 'ok' : 'error'}>{mensaje}</Mensaje>}<div className="d-flex flex-wrap gap-2 mt-3"><Boton type="submit">Guardar cambios</Boton></div></form></section></div></div></>
}
