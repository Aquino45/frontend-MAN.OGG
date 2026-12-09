// Cifras de la página Cifras: generales y por especie, calculadas de lo que entrega la API (nada
// escrito a mano). Nada es por árbol: solo conteos, promedios y sumas de grupos. Función pura.
import type { ArbolFeature, SectorFeature } from '@/api/cliente'
import { REGION_INTERFAZ } from '@/config/constantes'
import { claveDeEspecie, contarEspecies } from '@/compartido/especiesPorZona'
import {
  estadisticasDeEspecie,
  type AlturasDeEspecie,
  type Co2DeEspecie,
} from '@/compartido/estadisticasEspecie'
import { listarSectores } from './sectores'

export interface FilaSectorCifras {
  clave: string
  etiqueta: string
  arboles: number
  especies: number
}

export interface FilaEspecieCifras {
  clave: string
  // «Molle (Schinus molle)», o el único nombre que haya
  etiqueta: string
  nombreComun: string | null
  nombreCientifico: string | null
  ejemplares: number
  altura: AlturasDeEspecie
  co2: Co2DeEspecie
}

export interface CifrasCenso {
  totalArboles: number
  especies: number
  sectores: number
  // Árboles sin ningún nombre: no entran a las filas por especie
  sinEspecie: number
  porSector: FilaSectorCifras[]
  porEspecie: FilaEspecieCifras[]
  // Árboles de las especies sin dato de CO₂: no entran a la suma
  sinDatoCo2: number
}

type Propiedades = ArbolFeature['properties']

const limpio = (texto: string | null | undefined) => texto?.trim() || null

function etiquetaDe(comun: string | null, cientifico: string | null): string {
  if (comun !== null && cientifico !== null) return `${comun} (${cientifico})`
  return comun ?? cientifico ?? ''
}

function filasPorEspecie(arboles: readonly ArbolFeature[]): FilaEspecieCifras[] {
  const grupos = new Map<string, Propiedades[]>()
  for (const { properties } of arboles) {
    const clave = claveDeEspecie(properties)
    if (clave === null) continue
    grupos.set(clave, [...(grupos.get(clave) ?? []), properties])
  }
  const filas = [...grupos].map(([clave, miembros]) => {
    const nombreComun = miembros.map((m) => limpio(m.nombre_comun)).find((n) => n !== null) ?? null
    const nombreCientifico =
      miembros.map((m) => limpio(m.nombre_cientifico)).find((n) => n !== null) ?? null
    const estadisticas = estadisticasDeEspecie(miembros)
    return {
      clave,
      etiqueta: etiquetaDe(nombreComun, nombreCientifico),
      nombreComun,
      nombreCientifico,
      ejemplares: estadisticas.ejemplares,
      altura: estadisticas.altura,
      co2: estadisticas.co2,
    }
  })
  const orden = (fila: FilaEspecieCifras) => fila.nombreCientifico ?? fila.nombreComun ?? ''
  return filas.sort(
    (a, b) => b.ejemplares - a.ejemplares || orden(a).localeCompare(orden(b), REGION_INTERFAZ),
  )
}

export function calcularCifrasCenso(
  sectores: readonly SectorFeature[],
  arboles: readonly ArbolFeature[],
): CifrasCenso {
  const porEspecie = filasPorEspecie(arboles)
  const porSector = listarSectores(sectores, arboles).map(({ clave, etiqueta }) => {
    const deLaZona = arboles.filter(({ properties }) => String(properties.sector) === clave)
    return { clave, etiqueta, arboles: deLaZona.length, especies: contarEspecies(deLaZona) }
  })
  return {
    totalArboles: arboles.length,
    especies: contarEspecies(arboles),
    sectores: sectores.length,
    sinEspecie: arboles.filter(({ properties }) => claveDeEspecie(properties) === null).length,
    porSector,
    porEspecie,
    sinDatoCo2: porEspecie.reduce((suma, fila) => suma + fila.co2.sinDato, 0),
  }
}
