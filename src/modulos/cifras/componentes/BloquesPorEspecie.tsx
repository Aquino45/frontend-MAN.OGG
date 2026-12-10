// Por especie: ejemplares (vivos, con sus sin ubicar, muertos y en revisión de /conteos), altura (promedio con mínimo y máximo) y CO₂ total. Un valor sin dato se
// dice con texto. El CO₂ no distingue si la API lo marca como simulado.
import { useId } from 'react'
import { TEXTOS_BLOQUES_CIFRAS as T } from '@/config/tablero'
import type { FilaEspecieCifras } from '../lib/cifrasCenso'
import { formatearAltura, formatearCo2, formatearEntero } from '../lib/formatos'
import { BloqueBarras, type FilaBarras } from './BloqueBarras'

interface PropsBloquesPorEspecie {
  filas: readonly FilaEspecieCifras[]
  sinEspecie: number
  sinDatoCo2: number
}

const o = (texto: string | null) => texto ?? T.sinDato

function filasDeEjemplares(filas: readonly FilaEspecieCifras[]): FilaBarras[] {
  return filas.map((fila) => ({
    clave: fila.clave,
    etiqueta: fila.etiqueta,
    valor: fila.ejemplares,
    texto: formatearEntero(fila.ejemplares),
    celdas: [
      formatearEntero(fila.ejemplares),
      formatearEntero(fila.conteo.sinUbicar),
      formatearEntero(fila.conteo.muertos),
      formatearEntero(fila.conteo.enRevision),
    ],
  }))
}

function filasDeAltura(filas: readonly FilaEspecieCifras[]): FilaBarras[] {
  return filas.map(({ clave, etiqueta, altura }) => {
    const promedio = formatearAltura(altura.promedio)
    const minimo = formatearAltura(altura.minimo)
    const maximo = formatearAltura(altura.maximo)
    return {
      clave,
      etiqueta,
      valor: altura.promedio ?? 0,
      texto:
        promedio === null
          ? T.sinDato
          : `${promedio} (${T.especie.altura.rango.replace('{minimo}', o(minimo)).replace('{maximo}', o(maximo))})`,
      celdas: [o(promedio), o(minimo), o(maximo), formatearEntero(altura.medidos)],
    }
  })
}

function filasDeCo2(filas: readonly FilaEspecieCifras[]): FilaBarras[] {
  return filas.map(({ clave, etiqueta, co2 }) => {
    const total = co2.totalKg === null ? null : formatearCo2(co2.totalKg)
    return {
      clave,
      etiqueta,
      valor: co2.totalKg ?? 0,
      texto: o(total),
      celdas: [o(total), formatearEntero(co2.sinDato)],
    }
  })
}

export function BloquesPorEspecie({ filas, sinEspecie, sinDatoCo2 }: PropsBloquesPorEspecie) {
  const idTitulo = useId()
  const textos = T.especie
  const notaSinEspecie =
    sinEspecie === 0
      ? undefined
      : sinEspecie === 1
        ? textos.ejemplares.sinEspecieUno
        : textos.ejemplares.sinEspecie.replace('{n}', formatearEntero(sinEspecie))
  const notaSinDatoCo2 =
    sinDatoCo2 === 0
      ? undefined
      : sinDatoCo2 === 1
        ? textos.co2.sinDatoNotaUno
        : textos.co2.sinDatoNota.replace('{n}', formatearEntero(sinDatoCo2))
  return (
    <section className="cifras-seccion" aria-labelledby={idTitulo}>
      <h2 id={idTitulo} className="cifras-bloque__titulo">
        {textos.titulo}
      </h2>
      <div className="cifras__bloques">
        <BloqueBarras
          titulo={textos.ejemplares.titulo}
          descripcion={textos.ejemplares.descripcion}
          columnas={[
            textos.ejemplares.columna,
            textos.ejemplares.valor,
            textos.ejemplares.sinUbicar,
            textos.ejemplares.muertos,
            textos.ejemplares.enRevision,
          ]}
          filas={filasDeEjemplares(filas)}
          nota={notaSinEspecie}
        />
        <BloqueBarras
          titulo={textos.altura.titulo}
          descripcion={textos.altura.descripcion}
          columnas={[
            textos.altura.columna,
            textos.altura.promedio,
            textos.altura.minimo,
            textos.altura.maximo,
            textos.altura.medidos,
          ]}
          filas={filasDeAltura(filas)}
        />
        <BloqueBarras
          titulo={textos.co2.titulo}
          descripcion={textos.co2.descripcion}
          columnas={[textos.co2.columna, textos.co2.total, textos.co2.sinDato]}
          filas={filasDeCo2(filas)}
          nota={notaSinDatoCo2}
        />
      </div>
    </section>
  )
}
