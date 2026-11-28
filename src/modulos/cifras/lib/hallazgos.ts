// El hallazgo de cada gráfico del tablero: una frase que dice lo que se ve en los datos visibles,
// para que el título cuente algo y no solo nombre el gráfico. Todo sale de los árboles de la API;
// cuando no hay un hallazgo claro (un empate, ningún dato) devuelve null y el gráfico usa su nombre.
// Funciones puras.
import type { ArbolFeature } from '@/api/cliente'
import { METRICAS_MAPA_CALOR, TEXTOS_TABLERO } from '@/config/tablero'
import { formatearMedida } from '@/lib/formatear'
import { formatearCo2 } from './cifrasCo2'
import type { MetricaMapa } from './filtrosTablero'
import type { FilaEspecie, Par, ProporcionNativas, SectorDelMapa } from './tablero'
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
    total: entero.format(filas.reduce((suma, fila) => suma + fila.cantidad, 0)),
  })
}

// Habla de los árboles de campo si los hay; si no, de los de ejemplo, y lo dice
export function hallazgoNativas(nativas: Par<ProporcionNativas | null>): string | null {
  const origen = nativas.campo ? 'campo' : 'ejemplo'
  const datos = nativas[origen]
  if (datos === null || datos.total === 0) return null
  return completar(textos.nativas, {
    n: entero.format(datos.nativas),
    total: entero.format(datos.total),
    origen: TEXTOS_TABLERO.kpis[origen],
    p: entero.format((datos.nativas / datos.total) * PORCENTAJE),
  })
}

// El rango de DAP con más árboles (campo y ejemplo juntos); null si hay empate o no hay árboles
export function rangoMasComun(rangos: readonly RangoDap[]): RangoDap | null {
  return elMayor(rangos, (rango) => rango.campo + rango.ejemplo)
}

export function hallazgoTamano(histograma: HistogramaDap): string | null {
  const rango = rangoMasComun(histograma.rangos)
  if (rango === null) return null
  return completar(textos.tamano, {
    desde: entero.format(rango.desdeCm),
    hasta: entero.format(rango.hastaCm),
    n: entero.format(rango.campo + rango.ejemplo),
    total: entero.format(histograma.rangos.reduce((suma, r) => suma + r.campo + r.ejemplo, 0)),
  })
}

export function hallazgoDispersion(puntos: readonly PuntoDispersion[]): string | null {
  const visibles = puntos.filter((punto) => punto.visible)
  if (visibles.length === 0) return null
  const dap = formatearMedida(Math.max(...visibles.map((punto) => punto.dapCm)), 'dapCm')
  const altura = formatearMedida(Math.max(...visibles.map((punto) => punto.alturaM)), 'alturaM')
  return dap === null || altura === null ? null : completar(textos.dispersion, { dap, altura })
}

export function hallazgoEstado(filas: readonly FilaEstado[]): string | null {
  const porEstado = new Map<string, number>()
  for (const { estado, cantidad } of filas.flatMap((fila) => fila.segmentos)) {
    // «Sin dato» no es un estado: de él no se afirma nada (sí cuenta en el total)
    if (estado === TEXTOS_TABLERO.estado.sinDato) continue
    porEstado.set(estado, (porEstado.get(estado) ?? 0) + cantidad)
  }
  const mayor = elMayor([...porEstado], ([, cantidad]) => cantidad)
  if (mayor === null) return null
  return completar(textos.estado, {
    estado: mayor[0],
    n: entero.format(mayor[1]),
    total: entero.format(filas.reduce((suma, fila) => suma + fila.total, 0)),
  })
}

export function hallazgoMapa(datos: readonly SectorDelMapa[], metrica: MetricaMapa): string | null {
  const mayor = elMayor(datos, (sector) => sector.valor ?? 0)
  if (mayor === null || mayor.valor === null) return null
  if (metrica === METRICAS_MAPA_CALOR.co2) {
    const valor = formatearCo2(mayor.valor, 'almacenado')
    return completar(textos.mapaCo2, { sector: mayor.nombre, valor })
  }
  if (metrica === METRICAS_MAPA_CALOR.dap) {
    const valor = formatearMedida(mayor.valor, 'dapCm') ?? ''
    return completar(textos.mapaDap, { sector: mayor.nombre, valor })
  }
  return completar(textos.mapaArboles, { sector: mayor.nombre, valor: entero.format(mayor.valor) })
}

// DAP medio de los árboles que lo tienen medido; null si ninguno
export function dapMedioCm(arboles: readonly ArbolFeature[]): number | null {
  const medidos = arboles.flatMap(({ properties }) =>
    properties.dap_cm === null ? [] : [properties.dap_cm],
  )
  if (medidos.length === 0) return null
  return medidos.reduce((suma, dap) => suma + dap, 0) / medidos.length
}
