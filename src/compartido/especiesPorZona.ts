// Especies de cada zona (sector), con las principales primero: salen de los árboles que trae la API.
// Lo usan Inicio (con tope) y la página de Especies (sin tope).
// Función pura: no pide datos. La información es por especie y zona: no lleva códigos de árbol.
import type { ArbolFeature, SectorFeature } from '@/api/cliente'
import { REGION_INTERFAZ } from '@/config/constantes'

export interface EspeciePrincipal {
  // Nombre científico (o, si falta, el común) sin espacios de más y en minúsculas
  clave: string
  nombreComun: string | null
  nombreCientifico: string | null
  cantidad: number
}

export interface ZonaConEspecies {
  sectorId: number
  nombreSector: string
  especies: EspeciePrincipal[]
}

const limpio = (texto: string | null | undefined) => texto?.trim() || null

// Qué especie es un árbol: su nombre científico (o, si falta, el común) sin espacios de más y en minúsculas.
// Es la clave con la que se agrupan los ejemplares (aquí y en el resaltado por especie del mapa).
export function claveDeEspecie(
  propiedades: Pick<ArbolFeature['properties'], 'nombre_comun' | 'nombre_cientifico'>,
): string | null {
  const nombre = limpio(propiedades.nombre_cientifico) ?? limpio(propiedades.nombre_comun)
  return nombre === null ? null : nombre.toLocaleLowerCase(REGION_INTERFAZ)
}

// Cuántas especies distintas hay entre estos árboles (por `claveDeEspecie`). Un árbol sin ningún
// nombre no cuenta. Es la cuenta de Inicio y de Cifras, para que den lo mismo.
export function contarEspecies(arboles: readonly ArbolFeature[]): number {
  const claves = new Set<string>()
  for (const { properties } of arboles) {
    const clave = claveDeEspecie(properties)
    if (clave !== null) claves.add(clave)
  }
  return claves.size
}

function principales(
  arboles: readonly ArbolFeature['properties'][],
  maximo: number,
): EspeciePrincipal[] {
  const porClave = new Map<string, EspeciePrincipal>()
  for (const propiedades of arboles) {
    const nombreComun = limpio(propiedades.nombre_comun)
    const nombreCientifico = limpio(propiedades.nombre_cientifico)
    const clave = claveDeEspecie(propiedades)
    if (clave === null) continue
    const existente = porClave.get(clave)
    if (existente) {
      existente.cantidad += 1
      existente.nombreComun ??= nombreComun
    } else {
      porClave.set(clave, { clave, nombreComun, nombreCientifico, cantidad: 1 })
    }
  }
  const etiqueta = (especie: EspeciePrincipal) =>
    especie.nombreCientifico ?? especie.nombreComun ?? ''
  return [...porClave.values()]
    .sort(
      (a, b) => b.cantidad - a.cantidad || etiqueta(a).localeCompare(etiqueta(b), REGION_INTERFAZ),
    )
    .slice(0, maximo)
}

export function especiesPorZona(
  arboles: readonly ArbolFeature[],
  sectores: readonly SectorFeature[],
  maximo = Number.POSITIVE_INFINITY,
): ZonaConEspecies[] {
  return sectores
    .map((sector) => {
      const deLaZona = arboles
        .map((feature) => feature.properties)
        .filter((propiedades) => propiedades.sector === sector.properties.id)
      return {
        sectorId: sector.properties.id,
        nombreSector: sector.properties.nombre,
        especies: principales(deLaZona, maximo),
      }
    })
    .filter((zona) => zona.especies.length > 0)
}
