import { api } from '@/api/api'
import { endpoints } from '@/api/endpoints'
import type { claim, credencialesUsuarioDTO, respuestaAutenticacionDTO } from './auth.model'
import { guardarTokenLocalStorage, obtenerClaims } from './manejadorJWT'

export async function autenticarConAPI(credenciales: credencialesUsuarioDTO): Promise<claim[]> {
  const respuesta = await api.post<respuestaAutenticacionDTO & { usuario: { id:string; nombre:string; correo:string; rol:'cliente'|'administrador' } }>(endpoints.acceso, { correo:credenciales.userName, password:credenciales.password, captchaId:credenciales.captchaId, captchaRespuesta:credenciales.captchaRespuesta })
  guardarTokenLocalStorage({token:respuesta.data.token,expiracion:new Date(Date.now()+8*60*60*1000).toISOString()})
  localStorage.setItem('usuario-api',JSON.stringify(respuesta.data.usuario))
  return obtenerClaims()
}

export async function obtenerCaptchaAPI():Promise<{id:string;pregunta:string}> { const respuesta=await api.get(endpoints.captcha); return respuesta.data }
export async function registrarConAPI(nombre:string,correo:string,password:string) { const respuesta=await api.post(endpoints.registro,{nombre,correo,password}); return respuesta.data }
export async function solicitarRecuperacionAPI(correo:string) { const respuesta=await api.post(endpoints.recuperar,{correo}); return respuesta.data }
export async function restablecerConAPI(token:string,password:string) { const respuesta=await api.post(endpoints.restablecer,{token,password}); return respuesta.data }
