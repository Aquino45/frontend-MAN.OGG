// Cifras del tablero de Cifras: resumen, especies y mapa de calor. Todo se calcula de lo que entrega
// la API, nunca a mano. Funciones puras.
import type { ArbolFeature, SectorFeature } from '@/api/cliente'
import { METRICAS_MAPA_CALOR, ORIGEN_NATIVO, TEXTOS_TABLERO } from '@/config/tablero'
import { enlaceDeCartilla } from './cifrasCo2'
import { listarSectores } from './sectores'
import type { MetricaMapa } from './filtrosTablero'

export interface MayorDap {
  codigo: string
  dapCm: number
  especie: string | null
  // Ruta a la cartilla del árbol en el mapa
  enlace: string
}

export interface ProporcionNativas {
  nativas: number
  exoticas: number
  sinDato: number
  total: number
}

export interface Kpis {
  arboles: number
  // Especies distintas (por nombre científico)
  especies: number
  // kg de CO₂
  co2: number
  captura: number
  // Verdadero si algún valor de CO₂ viene marcado como simulado por la API
  haySimulado: boolean
  mayorDap: MayorDap | null
  // null si no hay árboles
  nativas: ProporcionNativas | null
}

type Propiedades = ArbolFeature['properties']

const nombreCientifico = (propiedades: Propiedades): string | null =>
  propiedades.nombre_cientifico?.trim() || null

const sumar = (valores: readonly (number | null)[]): number =>
  valores.reduce<number>((suma, valor) => suma + (valor ?? 0), 0)

const especiesDistintas = (lista: readonly Propiedades[]): number =>
  new Set(lista.map(nombreCientifico).filter((nombre) => nombre !== null)).size

function mayorDapDe(lista: readonly Propiedades[]): MayorDap | null {
  const conDap = lista.filter((propiedades) => propiedades.dap_cm !== null)
  if (conDap.length === 0) return null
  const mayor = conDap.reduce((ganador, actual) =>
    (actual.dap_cm ?? 0) > (ganador.dap_cm ?? 0) ||
    ((actual.dap_cm ?? 0) === (ganador.dap_cm ?? 0) && actual.codigo < ganador.codigo)
      ? actual
      : ganador,
  )
  return {
    codigo: mayor.codigo,
    dapCm: mayor.dap_cm ?? 0,
    especie: nombreCientifico(mayor),
    enlace: enlaceDeCartilla(mayor),
  }
}

function nativasDe(lista: readonly Propiedades[]): ProporcionNativas | null {
  if (lista.length === 0) return null
  const nativas = lista.filter((propiedades) => propiedades.origen === ORIGEN_NATIVO).length
  const sinDato = lista.filter((propiedades) => propiedades.origen === null).length
  return {
    nativas,
    exoticas: lista.length - nativas - sinDato,
    sinDato,
    total: lista.length,
  }
}

export function calcularKpis(arboles: readonly ArbolFeature[]): Kpis {
  const lista = arboles.map(({ properties }) => properties)
  return {
    arboles: lista.length,
    especies: especiesDistintas(lista),
    co2: sumar(lista.map((p) => p.co2_almacenado_kg)),
    captura: sumar(lista.map((p) => p.co2_captura_anual_kg)),
    haySimulado: lista.some(
      (p) => p.co2_simulado && (p.co2_almacenado_kg !== null || p.co2_captura_anual_kg !== null),
    ),
    mayorDap: mayorDapDe(lista),
    nativas: nativasDe(lista),
  }
}

// ---------- Especies ----------

export interface FilaEspecie {
  // Nombre científico: es lo que filtra. null en «Otras» y en «Sin especie», que no se pueden elegir
  clave: string | null
  etiqueta: string
  comun: string | null
  cantidad: number
  // Posición de su color en la paleta (la de «Otras» y «Sin especie» es la última)
  serie: number
}

// Todas las especies con nombre, de la más a la menos frecuente (a igual cantidad, por nombre)
export function especiesPorCantidad(arboles: readonly ArbolFeature[]): FilaEspecie[] {
  const grupos = new Map<string, FilaEspecie>()
  for (const { properties } of arboles) {
    const nombre = nombreCientifico(properties)
    if (nombre === null) continue
    const fila = grupos.get(nombre) ?? {
      clave: nombre,
      etiqueta: nombre,
      comun: properties.nombre_comun,
      cantidad: 0,
      serie: 0,
    }
    fila.cantidad += 1
    fila.comun ??= properties.nombre_comun
    grupos.set(nombre, fila)
  }
  return [...grupos.values()].sort(
    (a, b) => b.cantidad - a.cantidad || a.etiqueta.localeCompare(b.etiqueta),
  )
}

// La dona: las `maximo` especies más frecuentes, «Otras» con el resto y, aparte, los árboles sin
// especie. El color de cada una sale de su posición y se conserva aunque cambien los filtros si se
// le pasa `orden` (las especies ordenadas sobre TODOS los árboles).
export function agruparEspecies(
  arboles: readonly ArbolFeature[],
  maximo: number,
  orden: readonly FilaEspecie[] = especiesPorCantidad(arboles),
): FilaEspecie[] {
  const posicion = new Map(orden.map((fila, indice) => [fila.etiqueta, indice]))
  const presentes = especiesPorCantidad(arboles)
  const principales = presentes
    .filter((fila) => (posicion.get(fila.etiqueta) ?? Infinity) < maximo)
    .map((fila) => ({ ...fila, serie: posicion.get(fila.etiqueta) ?? 0 }))
    .sort((a, b) => b.cantidad - a.cantidad || a.serie - b.serie)
  const resto = presentes.filter((fila) => !((posicion.get(fila.etiqueta) ?? Infinity) < maximo))
  const filas: FilaEspecie[] = [...principales]
  if (resto.length > 0) {
    filas.push({
      clave: null,
      etiqueta: TEXTOS_TABLERO.especies.otras,
      comun: null,
      cantidad: resto.reduce((suma, fila) => suma + fila.cantidad, 0),
      serie: maximo,
    })
  }
  const sinNombre = arboles.filter(({ properties }) => nombreCientifico(properties) === null)
  if (sinNombre.length > 0) {
    filas.push({
      clave: null,
      etiqueta: TEXTOS_TABLERO.especies.sinNombre,
      comun: null,
      cantidad: sinNombre.length,
      serie: maximo,
    })
  }
  return filas
}

// ---------- Mapa de calor ----------

export interface SectorDelMapa {
  id: number
  nombre: string
  // Lo que mide el mapa; null si el sector no tiene dato para esa medida
  valor: number | null
  arboles: number
}

function medida(lista: readonly Propiedades[], metrica: MetricaMapa): number | null {
  if (metrica === METRICAS_MAPA_CALOR.arboles) return lista.length
  const valores = lista
    .map((p) => (metrica === METRICAS_MAPA_CALOR.co2 ? p.co2_almacenado_kg : p.dap_cm))
    .filter((valor) => valor !== null)
  if (valores.length === 0) return null
  const total = valores.reduce((suma, valor) => suma + valor, 0)
  return metrica === METRICAS_MAPA_CALOR.co2 ? total : total / valores.length
}

export function calcularMapaCalor(
  arboles: readonly ArbolFeature[],
  sectores: readonly SectorFeature[],
  metrica: MetricaMapa,
): SectorDelMapa[] {
  const nombres = new Map(listarSectores(sectores, arboles).map((s) => [s.clave, s.etiqueta]))
  return [...sectores]
    .sort((a, b) => a.properties.id - b.properties.id)
    .map(({ properties }) => {
      const delSector = arboles
        .map((arbol) => arbol.properties)
        .filter((propiedades) => propiedades.sector === properties.id)
      return {
        id: properties.id,
        nombre: nombres.get(String(properties.id)) ?? properties.nombre,
        valor: medida(delSector, metrica),
        arboles: delSector.length,
      }
    })
}

// ---------- Por sector ----------

export interface ValorDeSector {
  sectorId: number
  valor: number
}

// Suma, por sector, una medida de cada árbol (un null no suma). Para
// contar árboles, la medida es 1.
export function sumarPorSector(
  arboles: readonly ArbolFeature[],
  sectores: readonly SectorFeature[],
  medida: (propiedades: Propiedades) => number | null,
): ValorDeSector[] {
  return [...sectores]
    .sort((a, b) => a.properties.id - b.properties.id)
    .map(({ properties: sector }) => {
      const valor: ValorDeSector = { sectorId: sector.id, valor: 0 }
      for (const { properties } of arboles) {
        if (properties.sector !== sector.id) continue
        valor.valor += medida(properties) ?? 0
      }
      return valor
    })
}
