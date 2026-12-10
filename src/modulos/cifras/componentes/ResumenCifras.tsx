// El resumen: total de árboles (los vivos de /conteos, con sus sin ubicar, muertos y en revisión), de especies y de
// sectores. Las especies y los sectores se cuentan como «El censo hoy» de Inicio.
import { useId } from 'react'
import { totalDeArboles, type Conteo } from '@/compartido/conteos'
import { LineasDeConteo } from '@/compartido/LineasDeConteo'
import { TEXTOS_BLOQUES_CIFRAS } from '@/config/tablero'
import { formatearEntero } from '../lib/formatos'

interface PropsResumenCifras {
  // Los conteos de todo el campus: el total de árboles son los vivos
  conteo: Conteo
  especies: number
  sectores: number
}

export function ResumenCifras({ conteo, especies, sectores }: PropsResumenCifras) {
  const idTitulo = useId()
  const textos = TEXTOS_BLOQUES_CIFRAS.resumen
  const datos = [
    [textos.arboles, totalDeArboles(conteo)],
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
            {etiqueta === textos.arboles && <LineasDeConteo conteo={conteo} />}
          </div>
        ))}
      </div>
    </section>
  )
}
