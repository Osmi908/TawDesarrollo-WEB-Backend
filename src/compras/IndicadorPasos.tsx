const pasos = ['Reserva y compra', 'Comprobante de pago', 'Coordinar entrega']

export function IndicadorPasos({ actual }: { actual: number }) {
  return <ol className="list-group list-group-horizontal mb-4" aria-label={`Paso ${actual} de ${pasos.length}`}>
    {pasos.map((paso, indice) => {
      const numero = indice + 1
      const estado = numero < actual ? 'completado' : numero === actual ? 'actual' : 'pendiente'
      return <li key={paso} className={`list-group-item flex-fill ${estado === 'actual' ? 'list-group-item-primary' : ''}`} aria-current={numero === actual ? 'step' : undefined}>
        <span className="badge text-bg-primary me-2">{numero < actual ? '✓' : numero}</span>
        <span><small className="d-block">PASO {numero}</small><strong>{paso}</strong></span>
      </li>
    })}
  </ol>
}
