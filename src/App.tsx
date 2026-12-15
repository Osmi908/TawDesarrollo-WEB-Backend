import { Navigate, Route, Routes } from 'react-router-dom'
import { Acceso } from '@/auth/Acceso'
import { AdminSeccion } from '@/administracion/AdminSeccion'
import { ClienteSeccion } from '@/clientes/ClienteSeccion'
import { Catalogo } from '@/productos/Catalogo'
import { DetallePrenda } from '@/productos/DetallePrenda'
import { InicioTienda } from '@/tienda/InicioTienda'
import { LayoutProtegido, LayoutPublico } from '@/utils/Layout'
import { rutas } from '@/route-config'

export function App() {
  return <Routes>
    <Route element={<LayoutPublico />}>
      <Route index element={<InicioTienda />} />
      <Route path={rutas.tienda.slice(1)} element={<Catalogo />} />
      <Route path={rutas.prenda.slice(1)} element={<DetallePrenda />} />
      <Route path={rutas.acceso.slice(1)} element={<Acceso />} />
    </Route>
    <Route path="cliente" element={<LayoutProtegido rol="cliente" />}>
      <Route index element={<Navigate to="inicio" replace />} />
      <Route path=":seccion" element={<ClienteSeccion />} />
    </Route>
    <Route path="administracion" element={<LayoutProtegido rol="administrador" />}>
      <Route index element={<Navigate to="resumen" replace />} />
      <Route path=":seccion" element={<AdminSeccion />} />
    </Route>
    <Route path="*" element={<Navigate to={rutas.inicio} replace />} />
  </Routes>
}
