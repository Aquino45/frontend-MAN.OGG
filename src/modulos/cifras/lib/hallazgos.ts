// El hallazgo de cada gráfico del tablero: una frase que dice lo que se ve en los datos visibles,
// para que el título cuente algo y no solo nombre el gráfico. Todo sale de los árboles de la API.
// Cuando no hay un hallazgo claro (un empate, ningún dato) devuelve null y el gráfico usa su
// nombre. Funciones puras.
import type { ArbolFeature } from '@/api/cliente'
import { METRICAS_MAPA_CALOR, TEXTOS_TABLERO } from '@/config/tablero'
import { formatearMedida } from '@/lib/formatear'
import { formatearCo2 } from './cifrasCo2'
import type { MetricaMapa } from './filtrosTablero'
import type { FilaEspecie, ProporcionNativas, SectorDelMapa } from './tablero'
import type { FilaEstado, HistogramaDap, PuntoDispersion, RangoDap } from './tableroGraficos'

const PORCENTAJE = 100
const entero = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 0 })
const textos = TEXTOS_TABLERO.hallazgos

// Pone cada dato en su lugar del texto («{n}» → 12)
const completar = (plantilla: string, datos: Record<string, string | number>): string =>
  Object.entries(datos).reduce(
    (texto, [clave, valor]) => texto.replace(`{${clave}}`, String(valor)),
    plantilla,
  )

const sumar = (valores: readonly number[]): number =>
  valores.reduce((suma, valor) => suma + valor, 0)

// El elemento con el mayor valor; null si no hay ninguno, si el mayor es cero o si hay un empate
function elMayor<Elemento>(
  elementos: readonly Elemento[],
  valorDe: (elemento: Elemento) => number,
): Elemento | null {
  let mayor: Elemento | null = null
  let empate = false
  for (const elemento of elementos) {
    const valor = valorDe(elemento)
    if (mayor === null || valor > valorDe(mayor)) {
      mayor = elemento
      empate = false
    } else if (valor === valorDe(mayor)) {
      empate = true
    }
  }
  return mayor === null || empate || valorDe(mayor) <= 0 ? null : mayor
}

export function hallazgoEspecies(filas: readonly FilaEspecie[]): string | null {
  const mayor = elMayor(filas, (fila) => fila.cantidad)
  // «Otras» y «Sin especie» no son una especie: de ellas no se afirma nada
  if (mayor === null || mayor.clave === null) return null
  return completar(textos.especies, {
    especie: mayor.comun ?? mayor.etiqueta,
    n: entero.format(mayor.cantidad),
    total: entero.format(sumar(filas.map((fila) => fila.cantidad))),
  })
}

export function hallazgoNativas(nativas: ProporcionNativas | null): string | null {
  if (nativas === null || nativas.total <= 0) return null
  return completar(textos.nativas, {
    n: entero.format(nativas.nativas),
    total: entero.format(nativas.total),
    p: entero.format((nativas.nativas / nativas.total) * PORCENTAJE),
  })
}

// El rango de DAP con más árboles; null si hay empate o no hay árboles
export function rangoMasComun(rangos: readonly RangoDap[]): RangoDap | null {
  return elMayor(rangos, (rango) => rango.cantidad)
}

export function hallazgoTamano(histograma: HistogramaDap): string | null {
  const rango = rangoMasComun(histograma.rangos)
  if (rango === null) return null
  return completar(textos.tamano, {
    desde: entero.format(rango.desdeCm),
    hasta: entero.format(rango.hastaCm),
    n: entero.format(rango.cantidad),
    total: entero.format(sumar(histograma.rangos.map((r) => r.cantidad))),
  })
}

export function hallazgoDispersion(puntos: readonly PuntoDispersion[]): string | null {
  const visibles = puntos.filter((punto) => punto.visible)
  if (visibles.length === 0) return null
  const dap = formatearMedida(Math.max(...visibles.map((punto) => punto.dapCm)), 'dapCm')
  const altura = formatearMedida(Math.max(...visibles.map((punto) => punto.alturaM)), 'alturaM')
  if (dap === null || altura === null) return null
  return completar(textos.dispersion, { dap, altura })
}

export function hallazgoEstado(filas: readonly FilaEstado[]): string | null {
  const segmentos = filas.flatMap((fila) => fila.segmentos)
  const total = sumar(segmentos.map((s) => s.cantidad))
  if (total <= 0) return null
  const porEstado = new Map<string, number>()
  for (const { estado, cantidad } of segmentos) {
    // «Sin dato» no es un estado: de él no se afirma nada (sí cuenta en el total)
    if (estado === TEXTOS_TABLERO.estado.sinDato) continue
    porEstado.set(estado, (porEstado.get(estado) ?? 0) + cantidad)
  }
  const mayor = elMayor([...porEstado], ([, cantidad]) => cantidad)
  if (mayor === null) return null
  return completar(textos.estado, {
    estado: mayor[0],
    n: entero.format(mayor[1]),
    total: entero.format(total),
  })
}

export function hallazgoMapa(datos: readonly SectorDelMapa[], metrica: MetricaMapa): string | null {
  if (metrica === METRICAS_MAPA_CALOR.arboles) {
    const mayor = elMayor(datos, (sector) => sector.arboles)
    if (mayor === null) return null
    return completar(textos.mapaArboles, {
      sector: mayor.nombre,
      valor: entero.format(mayor.arboles),
    })
  }
  const mayor = elMayor(datos, (sector) => sector.valor ?? 0)
  if (mayor === null || mayor.valor === null) return null
  const esCo2 = metrica === METRICAS_MAPA_CALOR.co2
  return completar(esCo2 ? textos.mapaCo2 : textos.mapaDap, {
    sector: mayor.nombre,
    valor: esCo2
      ? formatearCo2(mayor.valor, 'almacenado')
      : (formatearMedida(mayor.valor, 'dapCm') ?? ''),
  })
}

// DAP medio de los árboles que lo tienen medido; null si ninguno
export function dapMedioCm(arboles: readonly ArbolFeature[]): number | null {
  const medidos = arboles.flatMap(({ properties }) =>
    properties.dap_cm === null ? [] : [properties.dap_cm],
  )
  if (medidos.length === 0) return null
  return sumar(medidos) / medidos.length
}
