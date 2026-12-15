import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { crearId, fechaISO, type DatosApp, type Producto, type Usuario } from '@/models/modelos'
import { RepositorioIndexedDB } from '@/services/RepositorioIndexedDB'
import type { claim } from '@/auth/auth.model'
import { useAutenticacion } from '@/auth/AutenticacionContext'
import { cerrarSesion, guardarClaimsDemo, obtenerClaims } from '@/auth/manejadorJWT'
import { api } from '@/api/api'
import { endpoints } from '@/api/endpoints'

const repositorio = new RepositorioIndexedDB()
const clienteQuery = new QueryClient()
interface Contexto { datos: DatosApp; usuario: Usuario | null; sesionCargada: boolean; guardar: (actualizar: (datos: DatosApp) => DatosApp, accion?: string, recurso?: string) => Promise<void>; ingresar: (usuario: Usuario, claimsApi?: claim[]) => void; salir: () => void }
const Context = createContext<Contexto | null>(null)

function ProveedorInterno({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const autenticacion = useAutenticacion()
  const consulta = useQuery({ queryKey: ['datos'], queryFn: () => repositorio.cargar() })
  const mutacion = useMutation({ mutationFn: (datos: DatosApp) => repositorio.guardar(datos) })
  const [usuario, setUsuario] = useState<Usuario | null>(() => {
    return null
  })
  const [sesionCargada, setSesionCargada] = useState(false)
  const catalogoSincronizado=useRef(false)
  useEffect(() => {
    if (!consulta.data) return
    if(import.meta.env.VITE_API_URL&&(!localStorage.getItem('token')||localStorage.getItem('tipo-sesion')!=='api')){localStorage.removeItem('usuario_actual');cerrarSesion()}
    const id = localStorage.getItem('usuario_actual')
    const usuarioGuardado = id ? consulta.data.usuarios.find((item) => item.id === id) ?? null : null
    const claimsGuardados = obtenerClaims()
    if (usuarioGuardado && claimsGuardados.length === 0) {
      localStorage.removeItem('usuario_actual')
      setUsuario(null)
    } else {
      setUsuario(usuarioGuardado)
      autenticacion.actualizar(claimsGuardados)
    }
    setSesionCargada(true)
  }, [consulta.data])
  useEffect(()=>{
    if(!consulta.data||catalogoSincronizado.current||!import.meta.env.VITE_API_URL)return
    catalogoSincronizado.current=true
    void api.get<Array<{id:string;nombre:string;descripcion:string;categoria:string;precio:number;stock:number;activo:boolean}>>(endpoints.productosPublicos).then(async respuesta=>{
      if(!respuesta.data.length)return
      const actual=queryClient.getQueryData<DatosApp>(['datos']);if(!actual)return
      const categorias=[...actual.categorias],productos=[...actual.productos]
      for(const item of respuesta.data){const nombre=item.categoria||'General';let categoria=categorias.find(c=>c.nombre.toLocaleLowerCase()===nombre.toLocaleLowerCase());if(!categoria){categoria={id:crearId(),nombre};categorias.push(categoria)}const previo=productos.find(p=>p.id===item.id);const producto:Producto={id:item.id,nombre:item.nombre,descripcion:item.descripcion||'',categoria_id:categoria.id,publicado:item.activo,mostrar_cantidad:false,destacado_live:false,variantes:[{id:previo?.variantes[0]?.id??crearId(),nombre:'Existencia general',precio_venta:Number(item.precio),existencia_fisica:Number(item.stock),disponibilidad_live:0}]};const posicion=productos.findIndex(p=>p.id===item.id);if(posicion<0)productos.push(producto);else productos[posicion]=producto}
      const combinado={...actual,categorias,productos};await repositorio.guardar(combinado);queryClient.setQueryData(['datos'],combinado)
    }).catch(()=>{})
  },[consulta.data,queryClient])
  const guardar = async (actualizar: (datos: DatosApp) => DatosApp, accion = 'actualización', recurso = 'sistema') => {
    const actual = queryClient.getQueryData<DatosApp>(['datos'])
    if (!actual) throw new Error('Los datos aún no están disponibles.')
    const actor = usuario?.id ?? 'visitante'
    const nuevo = actualizar(actual)
    nuevo.auditoria = [...nuevo.auditoria, { id: crearId(), actor_id: actor, accion, recurso, fecha: fechaISO(), detalle: accion }]
    await mutacion.mutateAsync(nuevo)
    queryClient.setQueryData(['datos'], nuevo)
  }
  const ingresar = (nuevoUsuario: Usuario, claimsApi?: claim[]) => { localStorage.setItem('usuario_actual', nuevoUsuario.id); setUsuario(nuevoUsuario); autenticacion.actualizar(claimsApi ?? guardarClaimsDemo(nuevoUsuario)); setSesionCargada(true) }
  const salir = () => { localStorage.removeItem('usuario_actual');const apiSesion=localStorage.getItem('tipo-sesion')==='api';const cerrar=()=>{cerrarSesion();localStorage.removeItem('usuario-api');autenticacion.actualizar([]);setUsuario(null);setSesionCargada(true)};if(apiSesion)void api.post('/auth/logout').finally(cerrar);else cerrar() }
  const valor = useMemo(() => ({ datos: consulta.data!, usuario, sesionCargada, guardar, ingresar, salir }), [consulta.data, usuario, sesionCargada])
  if (consulta.isLoading) return <div className="container py-5 text-center"><div className="spinner-border text-primary" role="status" /><p className="mt-2">Cargando Moda y Caprichos…</p></div>
  if (consulta.error || !consulta.data) return <div className="alert alert-danger m-4">No se pudo abrir el almacenamiento local. Revisa que IndexedDB esté habilitado.</div>
  return <Context.Provider value={valor}>{children}</Context.Provider>
}

export function ProveedorDatos({ children }: { children: ReactNode }) { return <QueryClientProvider client={clienteQuery}><ProveedorInterno>{children}</ProveedorInterno></QueryClientProvider> }
export function useDatos() { const contexto = useContext(Context); if (!contexto) throw new Error('useDatos debe usarse dentro de ProveedorDatos'); return contexto }
