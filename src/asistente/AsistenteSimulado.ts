import type { ServicioAsistente } from '@/services/puertos'
import type { DatosApp } from '@/models/modelos'

export class AsistenteSimulado implements ServicioAsistente {
  async responder(mensaje: string, datos: DatosApp, usuarioId: string): Promise<string> {
    const texto = mensaje.toLocaleLowerCase()
    if (texto.includes('precio')) return 'Puedo mostrar precios que estén registrados en el catálogo. Si un producto no tiene precio cargado, consulta con administración.'
    if (texto.includes('reserva')) return 'Para reservar, inicia sesión, selecciona una prenda y una variante disponible. La solicitud se registra solo después de validar disponibilidad.'
    if (texto.includes('pago')) return 'Consulta las instrucciones vigentes en tu compra. Enviar un comprobante no confirma el pago; administración debe revisarlo.'
    if (texto.includes('entrega') || texto.includes('recojo')) return 'Puedes proponer encuentro presencial, paquetería o un punto habitual. La coordinación queda pendiente hasta que administración la confirme.'
    if (texto.includes('estado') || texto.includes('mi compra')) {
      const compras = datos.compras.filter((compra) => compra.cliente_id === usuarioId)
      return compras.length ? `Encontré ${compras.length} compra(s) asociada(s) a tu cuenta. Revisa el historial para consultar su información registrada.` : 'No encontré compras asociadas a tu cuenta.'
    }
    return 'Puedo orientarte sobre productos, reservas, pagos y entregas usando la información registrada. Para una respuesta específica, describe qué prenda u operación quieres consultar; también puedo derivar tu consulta a administración.'
  }
}
