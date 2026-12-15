import type { ReactNode } from 'react'

export type Rol = 'cliente' | 'administrador'
export interface Usuario { id: string; nombre: string; correo: string; clave?: string; rol: Rol; telefono?: string }
export interface claim {
  nombre: string
  valor: string
}

export interface credencialesUsuarioDTO {
  userName: string
  password: string
  captchaId?: string
  captchaRespuesta?: string
}

export interface respuestaAutenticacionDTO {
  token: string
  expiracion: string
}

export interface usuarioDTO {
  id?: string
  email: string
  nombre?: string
}

export interface propsAutorizado {
  role?: string
  children: ReactNode
  noAutorizado?: ReactNode
}
