// El ranking de un gráfico: las especies identificadas con más valor, de mayor a menor. «No identificado»
// / «Por verificar» no compite (va aparte), y las que no tienen dato no entran. En un empate, por nombre.
// Funciones puras.
import { REGION_INTERFAZ } from '@/config/constantes'
import { esSinIdentificar } from '@/compartido/especieSinIdentificar'

interface Especie {
  nombreComun: string | null
  nombreCientifico: string | null
}

const nombreDe = (especie: Especie) => especie.nombreComun ?? especie.nombreCientifico ?? ''

// Las filas que tienen el dato que mide el gráfico, con su valor
const conValor = <Fila>(filas: readonly Fila[], medir: (fila: Fila) => number | null) =>
  filas.flatMap((fila) => {
    const valor = medir(fila)
    return valor !== null && Number.isFinite(valor) ? [{ fila, valor }] : []
  })

export function topPorValor<Fila extends Especie>(
  filas: readonly Fila[],
  medir: (fila: Fila) => number | null,
  cuantas: number,
): Fila[] {
  return conValor(filas, medir)
    .filter(({ fila }) => !esSinIdentificar(fila))
    .sort(
      (a, b) =>
        b.valor - a.valor || nombreDe(a.fila).localeCompare(nombreDe(b.fila), REGION_INTERFAZ),
    )
    .slice(0, cuantas)
    .map(({ fila }) => fila)
}

// Lo que se muestra debajo del ranking sin ocupar un cupo: lo no identificado que tiene el dato
export function fueraDelRanking<Fila extends Especie>(
  filas: readonly Fila[],
  medir: (fila: Fila) => number | null,
): Fila[] {
  return conValor(filas, medir)
    .filter(({ fila }) => esSinIdentificar(fila))
    .map(({ fila }) => fila)
}
