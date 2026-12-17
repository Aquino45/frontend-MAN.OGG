// Cuentas de los gráficos de Cifras: anchos en porcentaje, la proporción vivos/muertos y el texto
// alternativo. Funciones puras.
import { TEXTOS_BLOQUES_CIFRAS as T } from '@/config/tablero'

const COMPLETO = 100

export const porcentajeDe = (valor: number, maximo: number): string =>
  `${maximo === 0 ? 0 : (valor / maximo) * COMPLETO}%`

// Enteros que siempre suman 100 (o todos 0 si no hay árboles): se redondea hacia abajo y lo que falta
// va a los restos más grandes; en un empate, al primero
function porcentajesEnteros(valores: readonly number[]): number[] {
  const total = valores.reduce((suma, valor) => suma + valor, 0)
  if (total === 0) return valores.map(() => 0)
  const enteros = valores.map((valor) => Math.floor((valor * COMPLETO) / total))
  const resto = (indice: number) => (valores[indice] * COMPLETO) % total
  const faltan = COMPLETO - enteros.reduce((suma, entero) => suma + entero, 0)
  valores
    .map((_, indice) => indice)
    .sort((a, b) => resto(b) - resto(a))
    .slice(0, faltan)
    .forEach((indice) => (enteros[indice] += 1))
  return enteros
}

export function porcentajesDeProporcion(vivos: number, muertos: number, enRevision = 0) {
  const [deVivos, deMuertos, deRevision] = porcentajesEnteros([vivos, muertos, enRevision])
  return { vivos: deVivos, muertos: deMuertos, enRevision: deRevision }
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
