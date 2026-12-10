// El hallazgo de cada gráfico del tablero: una frase que dice lo que se ve en los datos visibles,
// para que el título cuente algo y no solo nombre el gráfico. Todo sale de los árboles de la API.
// Un hallazgo nunca suma árboles de campo con árboles de ejemplo: habla de los de campo si hay
// alguno y, si no, de los de ejemplo, y siempre dice de cuáles. Cuando no hay un hallazgo claro (un
// empate, ningún dato) devuelve null y el gráfico usa su nombre. Funciones puras.
import type { ArbolFeature } from '@/api/cliente'
import { METRICAS_MAPA_CALOR, TEXTOS_TABLERO } from '@/config/tablero'
import { formatearMedida } from '@/lib/formatear'
import { formatearCo2 } from './cifrasCo2'
import type { MetricaMapa } from './filtrosTablero'
import type { FilaEspecie, Par, ProporcionNativas, SectorDelMapa } from './tablero'
import type { FilaEstado, HistogramaDap, PuntoDispersion, RangoDap } from './tableroGraficos'

export type OrigenDeDatos = 'campo' | 'ejemplo'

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

// De qué árboles habla un hallazgo: de los de campo si hay alguno; si no, de los de ejemplo
export function origenDelHallazgo(campo: number, ejemplo: number): OrigenDeDatos | null {
  if (campo > 0) return 'campo'
  return ejemplo > 0 ? 'ejemplo' : null
}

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
  const origen = origenDelHallazgo(
    sumar(filas.map((fila) => fila.campo)),
    sumar(filas.map((fila) => fila.ejemplo)),
  )
  if (origen === null) return null
  const mayor = elMayor(filas, (fila) => fila[origen])
  // «Otras» y «Sin especie» no son una especie: de ellas no se afirma nada
  if (mayor === null || mayor.clave === null) return null
  return completar(textos.especies, {
    especie: mayor.comun ?? mayor.etiqueta,
    origen: TEXTOS_TABLERO.kpis[origen],
    n: entero.format(mayor[origen]),
    total: entero.format(sumar(filas.map((fila) => fila[origen]))),
  })
}

export function hallazgoNativas(nativas: Par<ProporcionNativas | null>): string | null {
  const origen = origenDelHallazgo(nativas.campo?.total ?? 0, nativas.ejemplo?.total ?? 0)
  const datos = origen === null ? null : nativas[origen]
  if (origen === null || datos === null) return null
  return completar(textos.nativas, {
    n: entero.format(datos.nativas),
    total: entero.format(datos.total),
    origen: TEXTOS_TABLERO.kpis[origen],
    p: entero.format((datos.nativas / datos.total) * PORCENTAJE),
  })
}

const origenDeRangos = (rangos: readonly RangoDap[]) =>
  origenDelHallazgo(
    sumar(rangos.map((rango) => rango.campo)),
    sumar(rangos.map((rango) => rango.ejemplo)),
  )

// El rango de DAP con más árboles del origen del que se habla; null si hay empate o no hay árboles
export function rangoMasComun(rangos: readonly RangoDap[]): RangoDap | null {
  const origen = origenDeRangos(rangos)
  return origen === null ? null : elMayor(rangos, (rango) => rango[origen])
}

export function hallazgoTamano(histograma: HistogramaDap): string | null {
  const origen = origenDeRangos(histograma.rangos)
  const rango = rangoMasComun(histograma.rangos)
  if (origen === null || rango === null) return null
  return completar(textos.tamano, {
    origen: TEXTOS_TABLERO.kpis[origen],
    desde: entero.format(rango.desdeCm),
    hasta: entero.format(rango.hastaCm),
    n: entero.format(rango[origen]),
    total: entero.format(sumar(histograma.rangos.map((r) => r[origen]))),
  })
}

export function hallazgoDispersion(puntos: readonly PuntoDispersion[]): string | null {
  const visibles = puntos.filter((punto) => punto.visible)
  const deCampo = visibles.filter((punto) => !punto.ejemplo)
  const origen = origenDelHallazgo(deCampo.length, visibles.length - deCampo.length)
  if (origen === null) return null
  const delOrigen = origen === 'campo' ? deCampo : visibles
  const dap = formatearMedida(Math.max(...delOrigen.map((punto) => punto.dapCm)), 'dapCm')
  const altura = formatearMedida(Math.max(...delOrigen.map((punto) => punto.alturaM)), 'alturaM')
  if (dap === null || altura === null) return null
  return completar(textos.dispersion, { origen: TEXTOS_TABLERO.kpis[origen], dap, altura })
}

export function hallazgoEstado(filas: readonly FilaEstado[]): string | null {
  const segmentos = filas.flatMap((fila) => fila.segmentos)
  const cantidadDe = (ejemplo: boolean) =>
    sumar(segmentos.filter((s) => s.ejemplo === ejemplo).map((s) => s.cantidad))
  const origen = origenDelHallazgo(cantidadDe(false), cantidadDe(true))
  if (origen === null) return null
  const porEstado = new Map<string, number>()
  for (const { estado, cantidad, ejemplo } of segmentos) {
    // «Sin dato» no es un estado: de él no se afirma nada (sí cuenta en el total)
    if (ejemplo !== (origen === 'ejemplo') || estado === TEXTOS_TABLERO.estado.sinDato) continue
    porEstado.set(estado, (porEstado.get(estado) ?? 0) + cantidad)
  }
  const mayor = elMayor([...porEstado], ([, cantidad]) => cantidad)
  if (mayor === null) return null
  return completar(textos.estado, {
    estado: mayor[0],
    origen: TEXTOS_TABLERO.kpis[origen],
    n: entero.format(mayor[1]),
    total: entero.format(cantidadDe(origen === 'ejemplo')),
  })
}

export function hallazgoMapa(datos: readonly SectorDelMapa[], metrica: MetricaMapa): string | null {
  const campo = sumar(datos.map((sector) => sector.arbolesCampo))
  const ejemplo = sumar(datos.map((sector) => sector.arbolesEjemplo))
  const origen = origenDelHallazgo(campo, ejemplo)
  if (origen === null) return null
  const deQue = TEXTOS_TABLERO.kpis[origen]
  if (metrica === METRICAS_MAPA_CALOR.arboles) {
    const cuenta = (sector: SectorDelMapa) =>
      origen === 'campo' ? sector.arbolesCampo : sector.arbolesEjemplo
    const mayor = elMayor(datos, cuenta)
    if (mayor === null) return null
    return completar(textos.mapaArboles, {
      sector: mayor.nombre,
      origen: deQue,
      valor: entero.format(cuenta(mayor)),
    })
  }
  // El CO₂ y el DAP medio de cada sector vienen ya calculados con todos sus árboles: si el mapa
  // mezcla campo y ejemplo, no se afirma nada
  if (campo > 0 && ejemplo > 0) return null
  const mayor = elMayor(datos, (sector) => sector.valor ?? 0)
  if (mayor === null || mayor.valor === null) return null
  const esCo2 = metrica === METRICAS_MAPA_CALOR.co2
  return completar(esCo2 ? textos.mapaCo2 : textos.mapaDap, {
    sector: mayor.nombre,
    origen: deQue,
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
