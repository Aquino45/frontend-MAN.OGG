// Por especie: árboles («N árboles (N muertos)», vivos + muertos, y los en revisión de /conteos),
// altura (promedio con mínimo y máximo) y CO₂ almacenado en total. El CO₂ no distingue si la API lo
// marca como simulado.
import { useId } from 'react'
import { SpriteArbol } from '@/compartido/marca/SpriteArbol'
import { TEXTOS_BLOQUES_CIFRAS as T } from '@/config/tablero'
import { useRecorte } from '../hooks/useRecorte'
import type { FilaEspecieCifras } from '../lib/cifrasCenso'
import { filasDeAltura, filasDeCo2, filasDeEjemplares } from '../lib/filasEspecie'
import { alternativaDe } from '../lib/graficos'
import { formatearEntero } from '../lib/formatos'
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
  const deCo2 = conSprite(filasDeCo2(filas))
  // Cada gráfico se expande por su cuenta; las tablas van siempre completas
  const recorteEjemplares = useRecorte(deEjemplares)
  const recorteAltura = useRecorte(deAltura)
  const recorteCo2 = useRecorte(deCo2)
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
          alternativa={alternativaDe(ejemplares.titulo, deEjemplares) + recorteEjemplares.aviso}
          idDibujo={recorteEjemplares.idDibujo}
          pie={recorteEjemplares.boton}
          nota={nota(sinEspecie, ejemplares.sinEspecieUno, ejemplares.sinEspecie)}
        >
          <BarrasHorizontales filas={recorteEjemplares.visibles} escala={deEjemplares} />
        </MarcoGrafico>
        <MarcoGrafico
          titulo={altura.titulo}
          descripcion={altura.descripcion}
          columnas={[altura.columna, altura.promedio, altura.minimo, altura.maximo, altura.medidos]}
          filas={deAltura}
          alternativa={alternativaDe(altura.titulo, deAltura) + recorteAltura.aviso}
          idDibujo={recorteAltura.idDibujo}
          pie={recorteAltura.boton}
        >
          <RangoAltura filas={recorteAltura.visibles} escala={deAltura} />
        </MarcoGrafico>
        <MarcoGrafico
          titulo={co2.titulo}
          descripcion={co2.descripcion}
          columnas={[co2.columna, co2.total, co2.sinDato]}
          filas={deCo2}
          alternativa={alternativaDe(co2.titulo, deCo2) + recorteCo2.aviso}
          idDibujo={recorteCo2.idDibujo}
          pie={recorteCo2.boton}
          nota={nota(sinDatoCo2, co2.sinDatoNotaUno, co2.sinDatoNota)}
        >
          <BarrasHorizontales filas={recorteCo2.visibles} escala={deCo2} />
        </MarcoGrafico>
      </div>
    </section>
  )
}
