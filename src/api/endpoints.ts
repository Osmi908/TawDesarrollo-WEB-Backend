// API NestJS de Moda y Caprichos.
export const endpoints = {
  acceso: '/auth/login',
  registro: '/auth/registro',
  captcha: '/auth/captcha',
  recuperar: '/auth/recuperar',
  restablecer: '/auth/restablecer',
  productos: '/productos',
  productosPublicos: '/productos/publico',
  reportePdf: '/reportes/pdf',
  reporteAccesos: '/reportes/accesos',
} as const
