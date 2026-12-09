// Las tarjetas de la página de Especies: una por especie y sector.
// Reutiliza la agrupación de especies por zona de Inicio. No lleva códigos de árbol.
import type { EspeciePrincipal, ZonaConEspecies } from '@/compartido/especiesPorZona'
import { REGION_INTERFAZ } from '@/config/constantes'
import { normalizarTexto, type FiltrosExplorar } from './filtros'

export interface EspecieDeSector extends EspeciePrincipal {
  // Único por sector y especie: sirve de clave de React
  id: string
  sectorId: number
  nombreSector: string
}

const etiquetaDe = (especie: EspeciePrincipal) =>
  especie.nombreCientifico ?? especie.nombreComun ?? ''

// Orden estable: por sector (como vienen de la API), más ejemplares primero y luego por nombre.
export function especiesDeSector(zonas: readonly ZonaConEspecies[]): EspecieDeSector[] {
  return zonas.flatMap((zona) =>
    [...zona.especies]
      .sort(
        (a, b) =>
          b.cantidad - a.cantidad || etiquetaDe(a).localeCompare(etiquetaDe(b), REGION_INTERFAZ),
      )
      .map((especie) => ({
        ...especie,
        id: `${zona.sectorId}|${especie.clave}`,
        sectorId: zona.sectorId,
        nombreSector: zona.nombreSector,
      })),
  )
}

// La búsqueda mira solo el nombre común y el científico
export function filtrarEspecies(
  especies: readonly EspecieDeSector[],
  filtros: FiltrosExplorar,
): EspecieDeSector[] {
  const texto = normalizarTexto(filtros.busqueda)
  return especies.filter((especie) => {
    if (filtros.sectorId !== null && especie.sectorId !== filtros.sectorId) return false
    if (texto === '') return true
    return [especie.nombreComun, especie.nombreCientifico].some(
      (campo) => campo !== null && normalizarTexto(campo).includes(texto),
    )
  })
}
