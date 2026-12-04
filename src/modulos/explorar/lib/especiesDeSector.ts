// Las tarjetas de la página de Especies: una por especie, sector y origen del dato (campo o ejemplo).
// Reutiliza la agrupación de especies por zona de Inicio. No lleva códigos de árbol.
import type { EspeciePrincipal, ZonaConEspecies } from '@/compartido/especiesPorZona'
import { REGION_INTERFAZ } from '@/config/constantes'
import { normalizarTexto, type FiltrosExplorar } from './filtros'

export interface EspecieDeSector extends EspeciePrincipal {
  // Único por sector, origen y especie: sirve de clave de React
  id: string
  sectorId: number
  nombreSector: string
  demo: boolean
}

const etiquetaDe = (especie: EspeciePrincipal) =>
  especie.nombreCientifico ?? especie.nombreComun ?? ''

// Orden estable: por sector (como vienen de la API), más ejemplares primero, luego por nombre y
// los de campo antes que los de ejemplo.
export function especiesDeSector(zonas: readonly ZonaConEspecies[]): EspecieDeSector[] {
  return zonas.flatMap((zona) =>
    [
      ...zona.deCampo.map((especie) => ({ especie, demo: false })),
      ...zona.deEjemplo.map((especie) => ({ especie, demo: true })),
    ]
      .sort(
        (a, b) =>
          b.especie.cantidad - a.especie.cantidad ||
          etiquetaDe(a.especie).localeCompare(etiquetaDe(b.especie), REGION_INTERFAZ) ||
          Number(a.demo) - Number(b.demo),
      )
      .map(({ especie, demo }) => ({
        ...especie,
        id: `${zona.sectorId}|${demo ? 'ejemplo' : 'campo'}|${especie.clave}`,
        sectorId: zona.sectorId,
        nombreSector: zona.nombreSector,
        demo,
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
    if (filtros.origen === 'campo' && especie.demo) return false
    if (filtros.origen === 'ejemplo' && !especie.demo) return false
    if (texto === '') return true
    return [especie.nombreComun, especie.nombreCientifico].some(
      (campo) => campo !== null && normalizarTexto(campo).includes(texto),
    )
  })
}
