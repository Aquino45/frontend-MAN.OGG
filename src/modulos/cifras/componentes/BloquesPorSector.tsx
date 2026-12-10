// Por sector: árboles vivos y muertos (apilados; «N árboles (N muertos)» es vivos + muertos) y
// especies distintas de cada sector.
import { useId } from 'react'
import { textoArboles } from '@/compartido/textosConteos'
import { TEXTOS_BLOQUES_CIFRAS } from '@/config/tablero'
import type { FilaSectorCifras } from '../lib/cifrasCenso'
import { alternativaDe } from '../lib/graficos'
import { formatearEntero } from '../lib/formatos'
import { BarrasApiladas } from './BarrasApiladas'
import { BarrasHorizontales } from './BarrasHorizontales'
import { LeyendaVivosMuertos } from './DonaProporcion'
import { MarcoGrafico } from './MarcoGrafico'

export function BloquesPorSector({ filas }: { filas: readonly FilaSectorCifras[] }) {
  const idTitulo = useId()
  const textos = TEXTOS_BLOQUES_CIFRAS.sector
  // La suma de las filas es el total del resumen
  const arboles = filas.map((fila) => ({
    clave: fila.clave,
    etiqueta: fila.etiqueta,
    vivos: fila.arboles - fila.muertos,
    muertos: fila.muertos,
    valor: fila.arboles,
    texto: textoArboles(fila.arboles, fila.muertos),
  }))
  const especies = filas.map((fila) => ({
    clave: fila.clave,
    etiqueta: fila.etiqueta,
    valor: fila.especies,
    texto: formatearEntero(fila.especies),
  }))
  return (
    <section className="cifras-seccion" aria-labelledby={idTitulo}>
      <h2 id={idTitulo} className="cifras-seccion__titulo">
        {textos.titulo}
      </h2>
      <div className="cifras__bloques">
        <MarcoGrafico
          titulo={textos.arboles.titulo}
          descripcion={textos.arboles.descripcion}
          columnas={[textos.arboles.columna, textos.arboles.valor, textos.arboles.vivos]}
          filas={arboles.map((fila) => ({
            ...fila,
            celdas: [fila.texto, formatearEntero(fila.vivos)],
          }))}
          alternativa={alternativaDe(textos.arboles.titulo, arboles)}
          leyenda={<LeyendaVivosMuertos />}
        >
          <BarrasApiladas filas={arboles} />
        </MarcoGrafico>
        <MarcoGrafico
          titulo={textos.especies.titulo}
          descripcion={textos.especies.descripcion}
          columnas={[textos.especies.columna, textos.especies.valor]}
          filas={especies.map((fila) => ({ ...fila, celdas: [fila.texto] }))}
          alternativa={alternativaDe(textos.especies.titulo, especies)}
        >
          <BarrasHorizontales filas={especies} />
        </MarcoGrafico>
      </div>
    </section>
  )
}
