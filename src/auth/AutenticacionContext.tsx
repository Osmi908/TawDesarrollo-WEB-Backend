import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import type { claim } from './auth.model'
import { obtenerClaims } from './manejadorJWT'

interface ValorAutenticacion {
  claims: claim[]
  actualizar(claims: claim[]): void
}

const ContextoAutenticacion = createContext<ValorAutenticacion | null>(null)

export function AutenticacionProvider({ children }: { children: ReactNode }) {
  const [claims, setClaims] = useState<claim[]>(obtenerClaims)
  const value = useMemo(() => ({ claims, actualizar: setClaims }), [claims])
  return <ContextoAutenticacion.Provider value={value}>{children}</ContextoAutenticacion.Provider>
}

export function useAutenticacion() {
  const contexto = useContext(ContextoAutenticacion)
  if (!contexto) throw new Error('useAutenticacion debe usarse dentro de AutenticacionProvider.')
  return contexto
}
