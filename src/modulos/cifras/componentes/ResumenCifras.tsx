// El resumen: total de árboles, de especies y de sectores, tal como los cuenta «El censo hoy» de Inicio.
import { useId } from 'react'
import { TEXTOS_BLOQUES_CIFRAS } from '@/config/tablero'
import { formatearEntero } from '../lib/formatos'

interface PropsResumenCifras {
  arboles: number
  especies: number
  sectores: number
}

export function ResumenCifras({ arboles, especies, sectores }: PropsResumenCifras) {
  const idTitulo = useId()
  const textos = TEXTOS_BLOQUES_CIFRAS.resumen
  const datos = [
    [textos.arboles, arboles],
    [textos.especies, especies],
    [textos.sectores, sectores],
  ] as const
  return (
    <section className="cifras-resumen" aria-labelledby={idTitulo}>
      <h2 id={idTitulo} className="cifras-bloque__titulo">
        {textos.titulo}
      </h2>
      <div className="cifras-resumen__lista">
        {datos.map(([etiqueta, valor]) => (
          <div key={etiqueta} className="cifras-resumen__dato" role="group" aria-label={etiqueta}>
            <span className="cifras-resumen__valor">{formatearEntero(valor)}</span>
            <span className="cifras-resumen__etiqueta">{etiqueta}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
