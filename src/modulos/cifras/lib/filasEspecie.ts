// Las filas de los tres gráficos por especie (árboles, altura y CO₂ total): lo que mide el dibujo,
// el texto de la fila y las celdas de la tabla. Un valor sin dato se dice con texto. Funciones puras.
import { textoArboles } from '@/compartido/textosConteos'
import { TEXTOS_BLOQUES_CIFRAS as T } from '@/config/tablero'
import type { FilaEspecieCifras } from './cifrasCenso'
import { formatearAltura, formatearCo2, formatearEntero } from './formatos'

const o = (texto: string | null) => texto ?? T.sinDato

export function filasDeEjemplares(filas: readonly FilaEspecieCifras[]) {
  return filas.map((fila) => {
    const texto = textoArboles(fila.total, fila.conteo.muertos)
    return {
      ...fila,
      valor: fila.total,
      texto,
      celdas: [texto, formatearEntero(fila.conteo.enRevision)],
    }
  })
}

export function filasDeAltura(filas: readonly FilaEspecieCifras[]) {
  return filas.map((fila) => {
    const { altura } = fila
    const promedio = formatearAltura(altura.promedio)
    const minimo = formatearAltura(altura.minimo)
    const maximo = formatearAltura(altura.maximo)
    const rango = T.especie.altura.rango
      .replace('{minimo}', o(minimo))
      .replace('{maximo}', o(maximo))
    return {
      ...fila,
      minimo: altura.minimo,
      promedio: altura.promedio,
      maximo: altura.maximo,
      valor: altura.promedio ?? 0,
      texto: promedio === null ? T.sinDato : `${promedio} (${rango})`,
      celdas: [o(promedio), o(minimo), o(maximo), formatearEntero(altura.medidos)],
    }
  })
}

export function filasDeCo2(filas: readonly FilaEspecieCifras[]) {
  return filas.map((fila) => {
    const total = fila.co2.totalKg === null ? null : formatearCo2(fila.co2.totalKg)
    return {
      ...fila,
      valor: fila.co2.totalKg ?? 0,
      texto: o(total),
      celdas: [o(total), formatearEntero(fila.co2.sinDato)],
    }
  })
}
