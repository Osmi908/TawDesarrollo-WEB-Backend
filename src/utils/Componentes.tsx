import { Link } from 'react-router-dom'
import { forwardRef, useState, type ReactNode } from 'react'

export function Marca({ compact = false }: { compact?: boolean }) {
  const [logoDisponible, setLogoDisponible] = useState(true)
  return <Link className={`d-inline-flex align-items-center gap-2 text-decoration-none text-dark fw-bold ${compact ? 'small' : ''}`} to="/" aria-label="Moda y Caprichos, inicio">
    {logoDisponible ? <img className="img-fluid" src="/images/logo-moda-caprichos.png" alt="Moda y Caprichos" onError={() => setLogoDisponible(false)} /> : <span className="d-inline-flex align-items-center gap-2"><span className="badge rounded-circle text-bg-primary p-2">M</span><span>Moda <span className="text-danger">&</span> Caprichos</span></span>}
  </Link>
}

export function Boton({ children, variante = 'primario', className = '', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variante?: 'primario' | 'secundario' | 'suave' | 'peligro' }) {
  const color = variante === 'primario' ? 'primary' : variante === 'peligro' ? 'danger' : variante === 'suave' ? 'light' : 'outline-primary'
  return <button className={`btn btn-${color} ${className.replaceAll('boton-chico', 'btn-sm')}`} {...props}>{children}</button>
}

export function Titulo({ etiqueta, titulo, descripcion, accion }: { etiqueta?: string; titulo: string; descripcion?: string; accion?: ReactNode }) {
  return <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4"><div>{etiqueta && <div className="small text-uppercase text-primary fw-bold">{etiqueta}</div>}<h1 className="h2 mb-1">{titulo}</h1>{descripcion && <p className="text-secondary mb-0">{descripcion}</p>}</div>{accion}</div>
}

export function Estado({ children }: { children: ReactNode }) {
  const valor = String(children).toLocaleLowerCase()
  const estilo = valor.includes('confirm') || valor.includes('aprobad') || valor.includes('recibid') ? 'success' : valor.includes('rechaz') || valor.includes('vencid') ? 'danger' : valor.includes('cancel') ? 'secondary' : 'primary'
  return <span className={`badge text-bg-${estilo}`}>{children}</span>
}

export function Mensaje({ children, tipo = 'info' }: { children: ReactNode; tipo?: 'info' | 'error' | 'ok' }) { const color = tipo === 'error' ? 'danger' : tipo === 'ok' ? 'success' : 'info'; return <div className={`alert alert-${color}`} role="status">{children}</div> }

export const Campo = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { etiqueta: string; error?: string }>(function Campo({ etiqueta, error, ...props }, ref) {
  return <label className="form-label d-block mb-3">{etiqueta}<input className={`form-control ${error ? 'is-invalid' : ''}`} {...props} ref={ref} />{error && <small className="invalid-feedback d-block">{error}</small>}</label>
})

export function Vacio({ titulo, detalle }: { titulo: string; detalle: string }) { return <div className="text-center border rounded bg-light p-4"><span className="text-primary fs-3">✦</span><strong>{titulo}</strong><p>{detalle}</p></div> }
