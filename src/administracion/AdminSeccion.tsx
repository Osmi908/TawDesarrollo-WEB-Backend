import { useParams } from 'react-router-dom'
import { AdminResumen } from './AdminResumen'
import { FormularioProductos } from '@/productos/FormularioProductos'
import { AdminInventario } from '@/inventario/AdminInventario'
import { AdminLive } from '@/live/AdminLive'
import { AdminReservas } from '@/reservas/AdminReservas'
import { PedidosAdmin } from '@/compras/PedidosAdmin'
import { AdminPagos } from '@/pagos/AdminPagos'
import { AdminEntregas } from '@/entregas/AdminEntregas'
import { AdminAsistente } from '@/asistente/AdminAsistente'
import { AdminSorteos } from '@/sorteos/AdminSorteos'
import { AdminDescuentos } from '@/descuentos/AdminDescuentos'
import { AdminPuntosCanjes } from '@/puntos/AdminPuntosCanjes'
import { AdminReportes } from '@/reportes/AdminReportes'

export function AdminSeccion() {
  const { seccion = 'resumen' } = useParams()
  switch (seccion) {
    case 'productos': return <FormularioProductos />
    case 'inventario': return <AdminInventario />
    case 'live': return <AdminLive />
    case 'reservas': return <AdminReservas />
    case 'pedidos': return <PedidosAdmin />
    case 'pagos': return <AdminPagos />
    case 'entregas': return <AdminEntregas />
    case 'asistente': return <AdminAsistente />
    case 'sorteos': return <AdminSorteos />
    case 'descuentos': return <AdminDescuentos />
    case 'puntos': return <AdminPuntosCanjes />
    case 'reportes': return <AdminReportes />
    default: return <AdminResumen />
  }
}
