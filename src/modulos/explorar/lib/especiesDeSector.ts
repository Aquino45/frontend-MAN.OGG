// Las tarjetas de la página de Especies: una por especie y sector, desde las filas de /conteos. «Ejemplares» son los
// vivos (publicados más sin ubicar) y los muertos van aparte. No lleva códigos de árbol.
import type { ConteoFila, SectorFeature } from '@/api/cliente'
import { especiesConConteo } from '@/compartido/conteos'
import { esSinIdentificar } from '@/compartido/especieSinIdentificar'
import type { EspeciePrincipal } from '@/compartido/especiesPorZona'
import { REGION_INTERFAZ } from '@/config/constantes'
import { normalizarTexto, type FiltrosExplorar } from './filtros'

export interface EspecieDeSector extends EspeciePrincipal {
  // Único por sector y especie: sirve de clave de React
  id: string
  sectorId: number
  nombreSector: string
  muertos: number
}

const etiquetaDe = (especie: Pick<EspeciePrincipal, 'nombreCientifico' | 'nombreComun'>) =>
  especie.nombreCientifico ?? especie.nombreComun ?? ''

// Orden estable: por sector (como vienen de la API), la especie sin identificar al final, más ejemplares
// primero y luego por nombre. Una especie sin vivos ni muertos (solo en revisión) no tiene tarjeta.
export function especiesDeSector(
  sectores: readonly SectorFeature[],
  filas: readonly ConteoFila[],
): EspecieDeSector[] {
  return sectores.flatMap((sector) =>
    especiesConConteo(filas, sector.properties.id)
      .filter(({ conteo }) => conteo.vivos > 0 || conteo.muertos > 0)
      .map(({ clave, nombreComun, nombreCientifico, conteo }) => ({
        clave,
        nombreComun,
        nombreCientifico,
        cantidad: conteo.vivos,
        muertos: conteo.muertos,
        id: `${sector.properties.id}|${clave}`,
        sectorId: sector.properties.id,
        nombreSector: sector.properties.nombre,
      }))
      .sort(
        (a, b) =>
          Number(esSinIdentificar(a)) - Number(esSinIdentificar(b)) ||
          b.cantidad - a.cantidad ||
          etiquetaDe(a).localeCompare(etiquetaDe(b), REGION_INTERFAZ),
      ),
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
