// Por especie: árboles («N árboles (N muertos)», vivos + muertos, y los en revisión de /conteos),
// altura (promedio con mínimo y máximo) y CO₂ almacenado en total. El CO₂ no distingue si la API lo
// marca como simulado. Cada gráfico es el Top de su valor entre las especies identificadas, y lo no
// identificado va aparte debajo; las tablas van completas (en CO₂, las especies con dato).
import { useId } from 'react'
import { SpriteArbol } from '@/compartido/marca/SpriteArbol'
import { ESPECIES_EN_EL_TOP, TEXTOS_BLOQUES_CIFRAS as T } from '@/config/tablero'
import type { FilaEspecieCifras } from '../lib/cifrasCenso'
import { filasDeAltura, filasDeCo2, filasDeEjemplares } from '../lib/filasEspecie'
import { alternativaDe } from '../lib/graficos'
import { formatearEntero } from '../lib/formatos'
import { fueraDelRanking, topPorValor } from '../lib/top'
import { BarrasHorizontales } from './BarrasHorizontales'
import { MarcoGrafico } from './MarcoGrafico'
import { RangoAltura } from './RangoAltura'

interface PropsBloquesPorEspecie {
  filas: readonly FilaEspecieCifras[]
  sinEspecie: number
  sinDatoCo2: number
}

const conSprite = <Fila extends FilaEspecieCifras>(filas: readonly Fila[]) =>
  filas.map((fila) => ({
    ...fila,
    icono: <SpriteArbol nombreCientifico={fila.nombreCientifico} nombreComun={fila.nombreComun} />,
  }))

// «N árboles … no aparecen», en singular o plural; sin ninguno no hay nota
const nota = (cantidad: number, uno: string, varios: string) =>
  cantidad === 0
    ? undefined
    : cantidad === 1
      ? uno
      : varios.replace('{n}', formatearEntero(cantidad))

export function BloquesPorEspecie({ filas, sinEspecie, sinDatoCo2 }: PropsBloquesPorEspecie) {
  const idTitulo = useId()
  const { titulo, ejemplares, altura, co2 } = T.especie
  const deEjemplares = conSprite(filasDeEjemplares(filas))
  const deAltura = conSprite(filasDeAltura(filas))
  // Antes del Top de CO₂ salen las especies sin dato
  const deCo2 = conSprite(filasDeCo2(filas.filter((fila) => fila.co2.totalKg !== null)))
  const ranking = <Fila extends FilaEspecieCifras & { texto: string; valor: number }>(
    titulo: string,
    filasDelGrafico: readonly Fila[],
    medir: (fila: Fila) => number | null,
  ) => {
    const top = topPorValor(filasDelGrafico, medir, ESPECIES_EN_EL_TOP)
    const aparte = fueraDelRanking(filasDelGrafico, medir).map((fila) => ({
      ...fila,
      etiqueta: T.especie.fueraDelRanking,
      aparte: true,
    }))
    const sobreLoDeAparte = aparte.map(
      ({ etiqueta, texto }) =>
        ` ${T.especie.alternativaAparte.replace('{etiqueta}', etiqueta).replace('{texto}', texto)}`,
    )
    return {
      dibujo: [...top, ...aparte],
      alternativa: alternativaDe(titulo, top) + sobreLoDeAparte.join(''),
    }
  }
  const deArboles = ranking(ejemplares.titulo, deEjemplares, (fila) => fila.total)
  const deAlturas = ranking(altura.titulo, deAltura, (fila) => fila.altura.promedio)
  const deCarbono = ranking(co2.titulo, deCo2, (fila) => fila.co2.totalKg)
  // Si ninguna especie tiene el dato, se dice con texto en vez de un gráfico en blanco
  const sinDato = <p className="cifras-nota">{T.sinDato}</p>
  const notaSinDatoCo2 = nota(sinDatoCo2, co2.sinDatoNotaUno, co2.sinDatoNota)
  return (
    <section className="cifras-seccion" aria-labelledby={idTitulo}>
      <h2 id={idTitulo} className="cifras-seccion__titulo">
        {titulo}
      </h2>
      <div className="cifras__bloques">
        <MarcoGrafico
          titulo={ejemplares.titulo}
          descripcion={ejemplares.descripcion}
          columnas={[ejemplares.columna, ejemplares.valor, ejemplares.enRevision]}
          filas={deEjemplares}
          alternativa={deArboles.alternativa}
          nota={nota(sinEspecie, ejemplares.sinEspecieUno, ejemplares.sinEspecie)}
        >
          <BarrasHorizontales filas={deArboles.dibujo} />
        </MarcoGrafico>
        <MarcoGrafico
          titulo={altura.titulo}
          descripcion={altura.descripcion}
          columnas={[altura.columna, altura.promedio, altura.minimo, altura.maximo, altura.medidos]}
          filas={deAltura}
          alternativa={deAlturas.alternativa}
        >
          {deAlturas.dibujo.length > 0 ? <RangoAltura filas={deAlturas.dibujo} /> : sinDato}
        </MarcoGrafico>
        <MarcoGrafico
          titulo={co2.titulo}
          descripcion={co2.descripcion}
          columnas={[co2.columna, co2.total, co2.sinDato]}
          filas={deCo2}
          alternativa={deCarbono.alternativa}
          nota={
            <>
              {co2.soloConDato}
              {notaSinDatoCo2 && `. ${notaSinDatoCo2}`}
            </>
          }
        >
          <BarrasHorizontales filas={deCarbono.dibujo} />
        </MarcoGrafico>
      </div>
    </section>
  )
}
