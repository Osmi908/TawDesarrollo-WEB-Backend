import { useParams } from 'react-router-dom'
import { ResumenCliente } from './ResumenCliente'
import { PerfilCliente } from './PerfilCliente'
import { MisCompras } from '@/compras/MisCompras'
import { MisReservas } from '@/reservas/MisReservas'
import { MisEntregas } from '@/entregas/MisEntregas'
import { PuntosCliente } from '@/puntos/PuntosCliente'
import { PromocionesCliente } from '@/descuentos/PromocionesCliente'
import { ChatCliente } from '@/asistente/ChatCliente'

export function ClienteSeccion() {
  const { seccion = 'inicio' } = useParams()
  switch (seccion) {
    case 'perfil': return <PerfilCliente />
    case 'compras': return <MisCompras />
    case 'reservas': return <MisReservas />
    case 'entregas': return <MisEntregas />
    case 'puntos': return <PuntosCliente />
    case 'promociones': return <PromocionesCliente />
    case 'asistente': return <ChatCliente />
    default: return <ResumenCliente />
  }
}