// Cuentas de los gráficos de Cifras: anchos en porcentaje, la proporción vivos/muertos y el texto
// alternativo. Funciones puras.
import { TEXTOS_BLOQUES_CIFRAS as T } from '@/config/tablero'

const COMPLETO = 100

export const porcentajeDe = (valor: number, maximo: number): string =>
  `${maximo === 0 ? 0 : (valor / maximo) * COMPLETO}%`

// Enteros que siempre suman 100 (o 0 y 0 si no hay árboles)
export function porcentajesDeProporcion(vivos: number, muertos: number) {
  const total = vivos + muertos
  if (total === 0) return { vivos: 0, muertos: 0 }
  const deVivos = Math.round((vivos / total) * COMPLETO)
  return { vivos: deVivos, muertos: COMPLETO - deVivos }
}

interface FilaDescrita {
  etiqueta: string
  valor: number
  texto: string
}

export function alternativaDe(titulo: string, filas: readonly FilaDescrita[]): string {
  const mayor = filas.reduce<FilaDescrita | null>(
    (elegida, fila) => (fila.valor > (elegida?.valor ?? 0) ? fila : elegida),
    null,
  )
  if (mayor === null) return T.alternativaSinDatos.replace('{titulo}', titulo)
  return T.alternativa
    .replace('{titulo}', titulo)
    .replace('{n}', String(filas.length))
    .replace('{mayor}', `${mayor.etiqueta}: ${mayor.texto}`)
}
