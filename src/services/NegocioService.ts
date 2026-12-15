import { crearId, fechaISO, type DatosApp, type Producto, type Reserva } from '@/models/modelos'

export class NegocioService {
  private static unidadesComprometidas(datos: DatosApp, varianteId: string) {
    return datos.reservas.filter((r) => r.variante_id === varianteId && (['solicitada', 'aceptada'].includes(r.estado) || (r.estado === 'asociada_compra' && !datos.compras.find((c) => c.id === r.compra_id)?.confirmada && !datos.compras.find((c) => c.id === r.compra_id)?.cancelada))).reduce((suma, reserva) => suma + reserva.cantidad, 0)
  }

  static reservar(datos: DatosApp, clienteId: string, productoId: string, varianteId: string, cantidad: number): DatosApp {
    const producto = datos.productos.find((item) => item.id === productoId)
    const variante = producto?.variantes.find((item) => item.id === varianteId)
    if (!producto || !variante || !Number.isInteger(cantidad) || cantidad < 1) throw new Error('Selecciona una variante y cantidad válidas.')
    const duplicada = datos.reservas.some((reserva) => reserva.cliente_id === clienteId && reserva.variante_id === varianteId && ['solicitada', 'aceptada'].includes(reserva.estado))
    if (duplicada) throw new Error('Ya existe una reserva activa para esta variante.')
    const comprometida = datos.reservas.filter((reserva) => reserva.variante_id === varianteId && (['solicitada', 'aceptada'].includes(reserva.estado) || (reserva.estado === 'asociada_compra' && !datos.compras.find((compra) => compra.id === reserva.compra_id)?.confirmada))).reduce((total, reserva) => total + reserva.cantidad, 0)
    const comprometidaCanje = datos.prendas_canje.filter((prenda) => prenda.variante_id === varianteId && prenda.publicada).reduce((total, prenda) => total + prenda.disponible, 0)
    const reservadoLiveGeneral = datos.transmisiones.some((item) => item.activa && item.producto_ids.includes(productoId)) ? 0 : variante.disponibilidad_live
    const disponible = Math.max(0, variante.existencia_fisica - comprometida - comprometidaCanje - reservadoLiveGeneral)
    if (cantidad > disponible) throw new Error('No hay unidades suficientes para esa solicitud.')
    const transmision = datos.transmisiones.find((item) => item.activa && item.producto_ids.includes(productoId))
    if (transmision) {
      const comprometidaLive = datos.reservas.filter((reserva) => reserva.variante_id === varianteId && reserva.transmision_id === transmision.id && (['solicitada', 'aceptada'].includes(reserva.estado) || (reserva.estado === 'asociada_compra' && !datos.compras.find((compra) => compra.id === reserva.compra_id)?.confirmada))).reduce((total, reserva) => total + reserva.cantidad, 0)
      if (cantidad > variante.disponibilidad_live - comprometidaLive) throw new Error('La disponibilidad asignada a esta transmisión no alcanza para esa solicitud.')
    }
    const nueva: Reserva = { id: crearId(), cliente_id: clienteId, producto_id: productoId, variante_id: varianteId, cantidad, estado: 'solicitada', creada_en: fechaISO(), transmision_id: transmision?.id }
    return { ...datos, reservas: [...datos.reservas, nueva] }
  }

  static crearCompraDesdeReserva(datos: DatosApp, reserva: Reserva): DatosApp {
    if (!['solicitada', 'aceptada'].includes(reserva.estado)) throw new Error('La reserva ya no puede asociarse a una compra.')
    const compraId = crearId()
    return {
      ...datos,
      reservas: datos.reservas.map((item) => item.id === reserva.id ? { ...item, estado: 'asociada_compra', compra_id: compraId } : item),
      compras: [...datos.compras, { id: compraId, cliente_id: reserva.cliente_id, reserva_ids: [reserva.id], producto_ids: [reserva.producto_id], confirmada: false, creada_en: fechaISO(), transmision_id: reserva.transmision_id }],
    }
  }

  static actualizarProducto(datos: DatosApp, producto: Producto): DatosApp {
    const existe = datos.productos.some((item) => item.id === producto.id)
    return { ...datos, productos: existe ? datos.productos.map((item) => item.id === producto.id ? producto : item) : [...datos.productos, producto] }
  }

  static ajustarExistencia(datos: DatosApp, productoId: string, varianteId: string, cantidad: number, motivo: string, modo: 'entrada' | 'ajuste', administradorId: string): DatosApp {
    if (!Number.isInteger(cantidad) || cantidad < 0) throw new Error('La cantidad debe ser un entero igual o mayor que cero.')
    const producto = datos.productos.find((item) => item.id === productoId)
    const variante = producto?.variantes.find((item) => item.id === varianteId)
    if (!producto || !variante) throw new Error('No se encontró el producto o variante.')
    const comprometido = NegocioService.unidadesComprometidas(datos, varianteId)
    const live = variante.disponibilidad_live
    const canje = datos.prendas_canje.filter((item) => item.variante_id === varianteId && item.publicada).reduce((suma, item) => suma + item.disponible, 0)
    const existenciaNueva = modo === 'entrada' ? variante.existencia_fisica + cantidad : cantidad
    if (existenciaNueva < comprometido + live + canje) throw new Error(`El ajuste no puede quedar por debajo de reservas (${comprometido}), cupo Live (${live}) y canjes asignados (${canje}).`)
    const movimiento = { id: crearId(), producto_id: productoId, variante_id: varianteId, tipo: modo, cantidad: modo === 'entrada' ? cantidad : existenciaNueva - variante.existencia_fisica, motivo, fecha: fechaISO(), actor_id: administradorId }
    return {
      ...datos,
      productos: datos.productos.map((item) => item.id === productoId ? { ...item, variantes: item.variantes.map((varianteItem) => varianteItem.id === varianteId ? { ...varianteItem, existencia_fisica: existenciaNueva } : varianteItem) } : item),
      movimientos_inventario: [...datos.movimientos_inventario, movimiento],
    }
  }

  static configurarDisponibilidadLive(datos: DatosApp, productoId: string, varianteId: string, cantidad: number): DatosApp {
    if (!Number.isInteger(cantidad) || cantidad < 0) throw new Error('Indica un cupo Live válido.')
    const producto = datos.productos.find((item) => item.id === productoId)
    const variante = producto?.variantes.find((item) => item.id === varianteId)
    if (!producto || !variante) throw new Error('No se encontró el producto o variante.')
    const comprometido = NegocioService.unidadesComprometidas(datos, varianteId)
    const canje = datos.prendas_canje.filter((item) => item.variante_id === varianteId && item.publicada).reduce((suma, item) => suma + item.disponible, 0)
    if (cantidad + comprometido + canje > variante.existencia_fisica) throw new Error('El cupo Live supera las unidades físicas no comprometidas tras reservas y canjes.')
    return { ...datos, productos: datos.productos.map((item) => item.id === productoId ? { ...item, variantes: item.variantes.map((varianteItem) => varianteItem.id === varianteId ? { ...varianteItem, disponibilidad_live: cantidad } : varianteItem) } : item) }
  }

  static cancelarReserva(datos: DatosApp, reservaId: string): DatosApp {
    const reserva = datos.reservas.find((item) => item.id === reservaId)
    if (!reserva || !['solicitada', 'aceptada', 'asociada_compra'].includes(reserva.estado)) throw new Error('La reserva ya no está activa.')
    const compra = datos.compras.find((item) => item.id === reserva.compra_id)
    if (reserva.estado === 'asociada_compra' && (compra?.confirmada || compra?.cancelada)) throw new Error('La compra ya no permite liberar esta reserva.')
    return {
      ...datos,
      reservas: datos.reservas.map((item) => item.id === reservaId ? { ...item, estado: 'cancelada' } : item),
      compras: datos.compras.map((item) => item.id === compra?.id ? { ...item, cancelada: true } : item),
    }
  }

  static confirmarPago(datos: DatosApp, comprobanteId: string, administradorId: string): DatosApp {
    const comprobante = datos.comprobantes.find((item) => item.id === comprobanteId)
    if (!comprobante || comprobante.estado !== 'pendiente_revision') throw new Error('El comprobante ya fue revisado o no existe.')
    const compra = datos.compras.find((item) => item.id === comprobante.compra_id)
    if (!compra) throw new Error('El comprobante no tiene una compra asociada.')
    if (compra.cancelada) throw new Error('No se puede confirmar el pago de una compra cancelada.')
    if (compra.confirmada) throw new Error('La compra ya fue confirmada con un pago anterior.')

    let productos = datos.productos
    let movimientosInventario = datos.movimientos_inventario
    for (const reservaId of compra.reserva_ids) {
      const reserva = datos.reservas.find((item) => item.id === reservaId)
      if (!reserva) continue
      const producto = productos.find((item) => item.id === reserva.producto_id)
      const variante = producto?.variantes.find((item) => item.id === reserva.variante_id)
      if (!producto || !variante || variante.existencia_fisica < reserva.cantidad) throw new Error('No hay inventario suficiente para confirmar esta compra.')
      productos = productos.map((item) => item.id === producto.id ? { ...item, variantes: item.variantes.map((v) => v.id === variante.id ? { ...v, existencia_fisica: v.existencia_fisica - reserva.cantidad } : v) } : item)
      movimientosInventario = [...movimientosInventario, { id: crearId(), producto_id: producto.id, variante_id: variante.id, tipo: 'salida', cantidad: -reserva.cantidad, motivo: `Compra confirmada ${compra.id}`, fecha: fechaISO(), actor_id: administradorId }]
    }

    const regla = datos.reglas_puntos.find((item) => item.activa)
    const movimientosPuntos = regla && !datos.movimientos_puntos.some((item) => item.referencia === compra.id && item.tipo === 'acumulacion')
      ? [...datos.movimientos_puntos, { id: crearId(), cliente_id: compra.cliente_id, cantidad: regla.puntos_por_compra, tipo: 'acumulacion' as const, referencia: compra.id, fecha: fechaISO() }]
      : datos.movimientos_puntos
    return {
      ...datos,
      productos,
      movimientos_inventario: movimientosInventario,
      movimientos_puntos: movimientosPuntos,
      comprobantes: datos.comprobantes.map((item) => item.id === comprobanteId ? { ...item, estado: 'confirmado' } : item),
      compras: datos.compras.map((item) => item.id === compra.id ? { ...item, confirmada: true, confirmada_en: fechaISO() } : item),
    }
  }

  static rechazarComprobante(datos: DatosApp, comprobanteId: string, observacion: string): DatosApp {
    const comprobante = datos.comprobantes.find((item) => item.id === comprobanteId)
    if (!comprobante || comprobante.estado !== 'pendiente_revision') throw new Error('El comprobante ya fue revisado o no existe.')
    return { ...datos, comprobantes: datos.comprobantes.map((item) => item.id === comprobanteId ? { ...item, estado: 'rechazado', observacion } : item) }
  }

  static decidirCanje(datos: DatosApp, canjeId: string, aprobado: boolean, administradorId: string): DatosApp {
    const canje = datos.canjes.find((item) => item.id === canjeId)
    if (!canje || canje.estado !== 'solicitado') throw new Error('La solicitud de canje ya fue resuelta o no existe.')
    if (!aprobado) return { ...datos, canjes: datos.canjes.map((item) => item.id === canjeId ? { ...item, estado: 'rechazado' } : item) }
    const prenda = datos.prendas_canje.find((item) => item.id === canje.prenda_id)
    const saldo = datos.movimientos_puntos.filter((item) => item.cliente_id === canje.cliente_id).reduce((total, item) => total + item.cantidad, 0)
    const producto = prenda && datos.productos.find((item) => item.id === prenda.producto_id)
    const variante = prenda && producto?.variantes.find((item) => item.id === prenda.variante_id)
    if (!prenda || !producto || !variante || prenda.disponible < 1 || saldo < canje.puntos || variante.existencia_fisica < 1) throw new Error('No se puede aprobar: falta disponibilidad o saldo suficiente.')
    const movimientoPuntos = { id: crearId(), cliente_id: canje.cliente_id, cantidad: -canje.puntos, tipo: 'debito' as const, referencia: canje.id, fecha: fechaISO() }
    const movimientoInventario = { id: crearId(), producto_id: producto.id, variante_id: variante.id, tipo: 'canje' as const, cantidad: -1, motivo: `Canje ${canje.id}`, fecha: fechaISO(), actor_id: administradorId }
    return {
      ...datos,
      canjes: datos.canjes.map((item) => item.id === canjeId ? { ...item, estado: 'aprobado' } : item),
      movimientos_puntos: [...datos.movimientos_puntos, movimientoPuntos],
      movimientos_inventario: [...datos.movimientos_inventario, movimientoInventario],
      prendas_canje: datos.prendas_canje.map((item) => item.id === prenda.id ? { ...item, disponible: item.disponible - 1 } : item),
      productos: datos.productos.map((item) => item.id === producto.id ? { ...item, variantes: item.variantes.map((v) => v.id === variante.id ? { ...v, existencia_fisica: v.existencia_fisica - 1 } : v) } : item),
    }
  }
}
