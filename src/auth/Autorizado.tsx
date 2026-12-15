import type { propsAutorizado } from './auth.model'
import { useAutenticacion } from './AutenticacionContext'

export function Autorizado({ role, children, noAutorizado = null }: propsAutorizado) {
  const { claims } = useAutenticacion()
  const permitido = claims.some((item) => item.nombre === 'role' && (!role || item.valor === role))
  return permitido ? children : noAutorizado
}
