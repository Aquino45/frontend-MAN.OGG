// El Top de un gráfico: las especies con más valor, de mayor a menor. Las que no tienen dato no entran.
// En un empate, «No identificado» va después y el resto por nombre. Función pura.
import { REGION_INTERFAZ } from '@/config/constantes'
import { esSinIdentificar } from '@/compartido/especieSinIdentificar'

interface Especie {
  nombreComun: string | null
  nombreCientifico: string | null
}

const nombreDe = (especie: Especie) => especie.nombreComun ?? especie.nombreCientifico ?? ''

export function topPorValor<Fila extends Especie>(
  filas: readonly Fila[],
  medir: (fila: Fila) => number | null,
  cuantas: number,
): Fila[] {
  return filas
    .flatMap((fila) => {
      const valor = medir(fila)
      return valor !== null && Number.isFinite(valor) ? [{ fila, valor }] : []
    })
    .sort(
      (a, b) =>
        b.valor - a.valor ||
        Number(esSinIdentificar(a.fila)) - Number(esSinIdentificar(b.fila)) ||
        nombreDe(a.fila).localeCompare(nombreDe(b.fila), REGION_INTERFAZ),
    )
    .slice(0, cuantas)
    .map(({ fila }) => fila)
}
