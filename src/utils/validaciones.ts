/** Reglas de formato compartidas por los formularios de la interfaz. */
export const patrones = {
  nombre: /^[\p{L}][\p{L}\p{M} .'-]{1,79}$/u,
  correo: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  url: /^https?:\/\/.+/i,
} as const

export function esContrasenaSegura(valor: string) {
  return valor.length >= 12 && /[a-z]/.test(valor) && /[A-Z]/.test(valor) && /\d/.test(valor) && /[^A-Za-z0-9]/.test(valor)
}
