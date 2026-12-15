import type { claim, respuestaAutenticacionDTO } from './auth.model'
import type { Usuario } from '@/models/modelos'

const llaveToken = 'token'
const llaveExpiracion = 'token-expiracion'
const llaveClaimsDemo = 'claims-sesion-demo'
const llaveTipoSesion = 'tipo-sesion'

export function guardarTokenLocalStorage(respuesta: respuestaAutenticacionDTO) {
  localStorage.setItem(llaveToken, respuesta.token)
  localStorage.setItem(llaveExpiracion, respuesta.expiracion)
  localStorage.setItem(llaveTipoSesion, 'api')
  localStorage.removeItem(llaveClaimsDemo)
}

function decodificarPayload(token: string): Record<string, unknown> {
  const payload = token.split('.')[1]
  if (!payload) throw new Error('El token no tiene un payload válido.')
  const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
  const bytes = Uint8Array.from(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')), (letra) => letra.charCodeAt(0))
  return JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>
}

export function obtenerClaims(): claim[] {
  const token = localStorage.getItem(llaveToken)
  if (token) {
    try {
      const propiedades = decodificarPayload(token)
      const venceEn = Number(propiedades.exp) * 1000 || new Date(localStorage.getItem(llaveExpiracion) ?? 0).getTime()
      if (!venceEn || venceEn <= Date.now()) { cerrarSesion(); return [] }
      return Object.entries(propiedades).flatMap(([nombreOriginal, valor]) => {
        const nombre = nombreOriginal.endsWith('/role') ? 'role' : nombreOriginal
        return (Array.isArray(valor) ? valor : [valor]).filter((item) => item != null).map((item) => ({ nombre, valor: String(item) }))
      })
    } catch { cerrarSesion(); return [] }
  }
  try { return JSON.parse(localStorage.getItem(llaveClaimsDemo) ?? '[]') as claim[] } catch { return [] }
}

export function crearClaimsDemo(usuario: Usuario): claim[] {
  return [{ nombre: 'email', valor: usuario.correo }, { nombre: 'role', valor: usuario.rol === 'administrador' ? 'admin' : 'cliente' }]
}

export function guardarClaimsDemo(usuario: Usuario): claim[] {
  const claims = crearClaimsDemo(usuario)
  localStorage.setItem(llaveClaimsDemo, JSON.stringify(claims))
  localStorage.setItem(llaveTipoSesion, 'demo')
  localStorage.removeItem(llaveToken)
  localStorage.removeItem(llaveExpiracion)
  return claims
}

export function cerrarSesion() {
  localStorage.removeItem(llaveToken)
  localStorage.removeItem(llaveExpiracion)
  localStorage.removeItem(llaveClaimsDemo)
  localStorage.removeItem(llaveTipoSesion)
}
