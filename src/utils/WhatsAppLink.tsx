import type { ReactNode } from 'react'

const numeroWhatsApp = (import.meta.env.VITE_WHATSAPP_NUMERO as string | undefined)?.replace(/\D/g, '')

export function WhatsAppLink({ mensaje, children = 'Coordinar por WhatsApp', className = 'boton boton-secundario', titulo = 'Abrir WhatsApp', numero }: { mensaje: string; children?: ReactNode; className?: string; titulo?: string; numero?: string }) {
  const destino = (numero || numeroWhatsApp)?.replace(/\D/g, '')
  const base = destino ? `https://wa.me/${destino}` : 'https://wa.me/'
  return <a className={className} href={`${base}?text=${encodeURIComponent(mensaje)}`} target="_blank" rel="noreferrer" title={titulo}>☏ {children}</a>
}
