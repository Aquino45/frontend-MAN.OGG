// Distribución por sector: árboles y especies distintas de cada sector.
import { useId } from 'react'
import { TEXTOS_BLOQUES_CIFRAS } from '@/config/tablero'
import type { FilaSectorCifras } from '../lib/cifrasCenso'
import { formatearEntero } from '../lib/formatos'
import { BloqueBarras, type FilaBarras } from './BloqueBarras'

export function BloquesPorSector({ filas }: { filas: readonly FilaSectorCifras[] }) {
  const idTitulo = useId()
  const textos = TEXTOS_BLOQUES_CIFRAS.sector
  const barras = (campo: 'arboles' | 'especies'): FilaBarras[] =>
    filas.map((fila) => ({
      clave: fila.clave,
      etiqueta: fila.etiqueta,
      valor: fila[campo],
      texto: formatearEntero(fila[campo]),
      celdas: [formatearEntero(fila[campo])],
    }))
  return (
    <section className="cifras-seccion" aria-labelledby={idTitulo}>
      <h2 id={idTitulo} className="cifras-bloque__titulo">
        {textos.titulo}
      </h2>
      <div className="cifras__bloques">
        <BloqueBarras
          titulo={textos.arboles.titulo}
          descripcion={textos.arboles.descripcion}
          columnas={[textos.arboles.columna, textos.arboles.valor]}
          filas={barras('arboles')}
        />
        <BloqueBarras
          titulo={textos.especies.titulo}
          descripcion={textos.especies.descripcion}
          columnas={[textos.especies.columna, textos.especies.valor]}
          filas={barras('especies')}
        />
      </div>
    </section>
  )
}
