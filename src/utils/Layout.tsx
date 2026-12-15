import { useState } from 'react'
import { Link, NavLink, Navigate, Outlet } from 'react-router-dom'
import { useDatos } from '@/utils/ProveedorDatos'
import { useAutenticacion } from '@/auth/AutenticacionContext'
import { Marca } from '@/utils/Componentes'
import { enlacesAdministracion, enlacesCliente } from '@/route-config'
import { Autorizado } from '@/auth/Autorizado'
import { WhatsAppLink } from '@/utils/WhatsAppLink'

export function Encabezado() {
  const { usuario, salir } = useDatos()
  const { claims } = useAutenticacion()
  const esAdmin = claims.some((claim) => claim.nombre === 'role' && claim.valor === 'admin')
  return <header className="navbar bg-white border-bottom sticky-top"><div className="container-fluid flex-wrap gap-3"><Marca /><nav className="nav"><NavLink className="nav-link" to="/">Tienda</NavLink><a className="nav-link" href="/#novedades">Novedades</a><a className="nav-link" href="/#live">TikTok Live</a></nav><div className="ms-auto d-flex align-items-center gap-2">{usuario ? <><Link className="btn btn-outline-primary" to={esAdmin ? '/administracion' : '/cliente'}>{esAdmin ? 'Panel admin' : 'Mi cuenta'}</Link><button className="btn btn-outline-secondary" title="Cerrar sesión" onClick={salir}>Salir</button></> : <Link className="btn btn-primary" to="/acceso">Ingresar</Link>}</div></div></header>
}

export function LayoutPublico() {
  return <div className="min-vh-100 d-flex flex-column"><Encabezado /><main className="flex-grow-1"><Outlet /></main><footer className="border-top bg-light py-4"><div className="container d-flex flex-wrap justify-content-between align-items-center gap-3"><Marca compact /><span className="text-secondary">Moda y Caprichos · Atención cercana, moda para ti.</span><span className="text-secondary">La tienda se actualiza durante nuestros Live.</span></div></footer></div>
}

export function LayoutProtegido({ rol }: { rol: 'cliente' | 'administrador' }) {
  const [menuAbierto, setMenuAbierto] = useState(false)
  const { usuario, sesionCargada } = useDatos()
  const { claims } = useAutenticacion()
  const rolEsperado = rol === 'administrador' ? 'admin' : 'cliente'
  const rolUsuario = claims.find((claim) => claim.nombre === 'role')?.valor
  const enlaces = rol === 'cliente' ? enlacesCliente : enlacesAdministracion
  const base = rol === 'cliente' ? '/cliente' : '/administracion'
  if (!sesionCargada) return <div className="container py-5 text-center"><div className="spinner-border text-primary" role="status" /><p className="mt-2">Cargando sesión…</p></div>
  if (!usuario) return <Navigate to="/acceso" replace />
  return <Autorizado role={rolEsperado} noAutorizado={<Navigate to={rolUsuario === 'admin' ? '/administracion' : '/cliente'} replace />}><div className="min-vh-100 bg-light"><Encabezado /><div className="container-fluid"><div className="row flex-nowrap"><aside className="col-12 col-md-3 col-xl-2 p-0 bg-white border-end"><div className="d-md-none p-2 border-bottom"><button type="button" className="btn btn-outline-primary w-100" aria-expanded={menuAbierto} aria-controls="menu-lateral" onClick={() => setMenuAbierto((abierto) => !abierto)}>{menuAbierto ? 'Cerrar menú' : `☰ ${rol === 'cliente' ? 'Mi espacio' : 'Administración'}`}</button></div><nav id="menu-lateral" aria-label={rol === 'cliente' ? 'Menú del cliente' : 'Menú de administración'} className={`p-3 ${menuAbierto ? 'd-block' : 'd-none'} d-md-block`}><div className="fw-bold text-uppercase small text-secondary mb-3">{rol === 'cliente' ? 'Mi espacio' : 'Administración'}</div><div className="d-grid gap-1">{enlaces.map(([path, icon, label]) => <NavLink key={path} to={`${base}/${path}`} onClick={() => setMenuAbierto(false)} className={({ isActive }) => `btn text-start ${isActive ? 'btn-primary' : 'btn-light text-dark'}`}><span className="me-2" aria-hidden="true">{icon}</span>{label}</NavLink>)}</div><div className="border-top mt-3 pt-3 small text-secondary">Sesión: <strong className="text-dark">{usuario.nombre}</strong><br />Rol: {rol === 'cliente' ? 'Cliente' : 'Administrador'}</div></nav></aside><main className="col p-3 p-lg-4 min-vh-100"><Outlet /></main></div></div><WhatsAppLink className="btn btn-success position-fixed bottom-0 end-0 m-3 shadow" mensaje={`Hola, soy ${usuario.nombre}. Necesito coordinar una compra o entrega de Moda y Caprichos.`} titulo="Coordinar por WhatsApp" /></div></Autorizado>
}
