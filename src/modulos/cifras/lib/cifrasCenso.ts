// Cifras de la página Cifras: generales y por especie, de lo que entrega la API (nada escrito a mano). Los
// conteos (vivos, sin ubicar, muertos, en revisión; totales y por especie) son sumas de las filas de /conteos; los
// promedios de altura y la suma de CO₂ salen de los árboles de la lista. Nada es por árbol. Función pura.
import type { ArbolFeature, ConteoFila, SectorFeature } from '@/api/cliente'
import { REGION_INTERFAZ } from '@/config/constantes'
import { LIMITES_TRAMOS_ALTURA_M } from '@/config/tablero'
import {
  conteoDeSector,
  especiesConConteo,
  sumarConteos,
  totalDeArboles,
  type Conteo,
} from '@/compartido/conteos'
import { esSinIdentificar } from '@/compartido/especieSinIdentificar'
import { claveDeEspecie, contarEspecies } from '@/compartido/especiesPorZona'
import {
  estadisticasDeEspecie,
  type AlturasDeEspecie,
  type Co2DeEspecie,
} from '@/compartido/estadisticasEspecie'
import { distribucionDeAlturas, type DistribucionAlturas } from './distribucionAlturas'
import { listarSectores } from './sectores'

export interface FilaSectorCifras {
  clave: string
  etiqueta: string
  // Árboles del sector: vivos + muertos de /conteos
  arboles: number
  muertos: number
  especies: number
}

export interface FilaEspecieCifras {
  clave: string
  // «Molle (Schinus molle)», o el único nombre que haya
  etiqueta: string
  nombreComun: string | null
  nombreCientifico: string | null
  // Árboles de la especie: vivos + muertos de /conteos (lo que muestran las barras y la tabla)
  total: number
  // Ejemplares: solo los vivos de /conteos
  ejemplares: number
  conteo: Conteo
  altura: AlturasDeEspecie
  co2: Co2DeEspecie
}

export interface CifrasCenso {
  // El total de árboles: vivos + muertos de /conteos
  totalArboles: number
  // Los conteos de todo el campus (vivos, sin ubicar, muertos y en revisión)
  conteo: Conteo
  especies: number
  sectores: number
  // Árboles sin ningún nombre: no entran a las filas por especie
  sinEspecie: number
  porSector: FilaSectorCifras[]
  porEspecie: FilaEspecieCifras[]
  // Árboles de las especies sin dato de CO₂: no entran a la suma
  sinDatoCo2: number
  // Alturas de los árboles de la lista (los publicados), por tramos
  alturas: DistribucionAlturas
}

type Propiedades = ArbolFeature['properties']

function etiquetaDe(comun: string | null, cientifico: string | null): string {
  if (comun !== null && cientifico !== null) return `${comun} (${cientifico})`
  return comun ?? cientifico ?? ''
}

function filasPorEspecie(
  arboles: readonly ArbolFeature[],
  filas: readonly ConteoFila[],
): FilaEspecieCifras[] {
  const arbolesPorClave = new Map<string, Propiedades[]>()
  for (const { properties } of arboles) {
    const clave = claveDeEspecie(properties)
    if (clave === null) continue
    arbolesPorClave.set(clave, [...(arbolesPorClave.get(clave) ?? []), properties])
  }
  const resultado = especiesConConteo(filas).map(
    ({ clave, nombreComun, nombreCientifico, conteo }) => {
      // La altura y el CO₂ salen de los árboles de la lista; una especie sin ninguno queda «sin dato»
      const estadisticas = estadisticasDeEspecie(arbolesPorClave.get(clave) ?? [])
      return {
        clave,
        etiqueta: etiquetaDe(nombreComun, nombreCientifico),
        nombreComun,
        nombreCientifico,
        total: totalDeArboles(conteo),
        ejemplares: conteo.vivos,
        conteo,
        altura: estadisticas.altura,
        co2: estadisticas.co2,
      }
    },
  )
  const orden = (fila: FilaEspecieCifras) => fila.nombreCientifico ?? fila.nombreComun ?? ''
  return resultado.sort(
    (a, b) =>
      // La especie sin identificar al final, como en las listas de especies
      Number(esSinIdentificar(a)) - Number(esSinIdentificar(b)) ||
      b.total - a.total ||
      orden(a).localeCompare(orden(b), REGION_INTERFAZ),
  )
}

export function calcularCifrasCenso(
  sectores: readonly SectorFeature[],
  arboles: readonly ArbolFeature[],
  filas: readonly ConteoFila[],
): CifrasCenso {
  const porEspecie = filasPorEspecie(arboles, filas)
  const conteo = sumarConteos(filas)
  const porSector = listarSectores(sectores, arboles).map(({ clave, etiqueta }) => {
    const deLaZona = arboles.filter(({ properties }) => String(properties.sector) === clave)
    const delSector = conteoDeSector(filas, Number(clave))
    return {
      clave,
      etiqueta,
      arboles: totalDeArboles(delSector),
      muertos: delSector.muertos,
      especies: contarEspecies(deLaZona),
    }
  })
  return {
    totalArboles: totalDeArboles(conteo),
    conteo,
    especies: contarEspecies(arboles),
    sectores: sectores.length,
    sinEspecie: arboles.filter(({ properties }) => claveDeEspecie(properties) === null).length,
    porSector,
    porEspecie,
    sinDatoCo2: porEspecie.reduce((suma, fila) => suma + fila.co2.sinDato, 0),
    alturas: distribucionDeAlturas(
      arboles.map(({ properties }) => properties),
      LIMITES_TRAMOS_ALTURA_M,
    ),
  }
}
