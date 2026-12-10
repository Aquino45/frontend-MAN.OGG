// Distribución por sector: árboles (vivos + muertos, con los muertos entre paréntesis) y especies distintas de cada sector.
import { useId } from 'react'
import { textoArboles } from '@/compartido/textosConteos'
import { TEXTOS_BLOQUES_CIFRAS } from '@/config/tablero'
import type { FilaSectorCifras } from '../lib/cifrasCenso'
import { formatearEntero } from '../lib/formatos'
import { BloqueBarras, type FilaBarras } from './BloqueBarras'

export function BloquesPorSector({ filas }: { filas: readonly FilaSectorCifras[] }) {
  const idTitulo = useId()
  const textos = TEXTOS_BLOQUES_CIFRAS.sector
  // Árboles: «N árboles (N muertos)», con el total = vivos + muertos; la suma de las filas es el total del resumen
  const barrasDeArboles = (): FilaBarras[] =>
    filas.map((fila) => ({
      clave: fila.clave,
      etiqueta: fila.etiqueta,
      valor: fila.arboles,
      texto: textoArboles(fila.arboles, fila.muertos),
      celdas: [textoArboles(fila.arboles, fila.muertos)],
    }))
  const barrasDeEspecies = (): FilaBarras[] =>
    filas.map((fila) => ({
      clave: fila.clave,
      etiqueta: fila.etiqueta,
      valor: fila.especies,
      texto: formatearEntero(fila.especies),
      celdas: [formatearEntero(fila.especies)],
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
          filas={barrasDeArboles()}
        />
        <BloqueBarras
          titulo={textos.especies.titulo}
          descripcion={textos.especies.descripcion}
          columnas={[textos.especies.columna, textos.especies.valor]}
          filas={barrasDeEspecies()}
        />
      </div>
    </section>
  )
}
