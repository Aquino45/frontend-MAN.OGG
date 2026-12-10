// Especies de cada zona (sector), con las principales primero: salen de los árboles que trae la API.
// Lo usan Inicio (con tope) y la página de Especies (sin tope).
// Función pura: no pide datos. La información es por especie y zona: no lleva códigos de árbol.
// Los de campo y los de ejemplo van en grupos separados, cada uno con su propio tope.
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
  deCampo: EspeciePrincipal[]
  deEjemplo: EspeciePrincipal[]
}

const limpio = (texto: string | null | undefined) => texto?.trim() || null

function principales(
  arboles: readonly ArbolFeature['properties'][],
  maximo: number,
): EspeciePrincipal[] {
  const porClave = new Map<string, EspeciePrincipal>()
  for (const propiedades of arboles) {
    const nombreComun = limpio(propiedades.nombre_comun)
    const nombreCientifico = limpio(propiedades.nombre_cientifico)
    const nombre = nombreCientifico ?? nombreComun
    if (nombre === null) continue
    const clave = nombre.toLocaleLowerCase(REGION_INTERFAZ)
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
        deCampo: principales(
          deLaZona.filter((propiedades) => !propiedades.demo),
          maximo,
        ),
        deEjemplo: principales(
          deLaZona.filter((propiedades) => propiedades.demo),
          maximo,
        ),
      }
    })
    .filter((zona) => zona.deCampo.length > 0 || zona.deEjemplo.length > 0)
}
