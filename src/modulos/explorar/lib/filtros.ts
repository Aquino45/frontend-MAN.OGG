// Búsqueda y filtros de la página de Especies, y su lectura y escritura en la URL.
// Funciones puras: no piden datos ni tocan el navegador. Los parámetros que ya no existen
// (estado, destacados) en un enlace viejo se ignoran.
import { ORIGENES_DATO, PARAMETROS_EXPLORAR } from '@/config/constantes'

export type OrigenDato = (typeof ORIGENES_DATO)[keyof typeof ORIGENES_DATO]

export interface FiltrosExplorar {
  // Texto del buscador tal como se escribió
  busqueda: string
  sectorId: number | null
  origen: OrigenDato | null
}

export const FILTROS_VACIOS: FiltrosExplorar = {
  busqueda: '',
  sectorId: null,
  origen: null,
}

// Minúsculas, sin tildes y sin espacios en los bordes: «ÁLAMO » y «alamo» son lo mismo.
export function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
}

function leerSectorId(texto: string | null): number | null {
  return texto !== null && /^[1-9]\d*$/.test(texto) ? Number(texto) : null
}

function leerOrigen(texto: string | null): OrigenDato | null {
  return Object.values(ORIGENES_DATO).find((origen) => origen === texto) ?? null
}

export function leerFiltros(consulta: string): FiltrosExplorar {
  const parametros = new URLSearchParams(consulta)
  return {
    busqueda: parametros.get(PARAMETROS_EXPLORAR.busqueda) ?? '',
    sectorId: leerSectorId(parametros.get(PARAMETROS_EXPLORAR.sector)),
    origen: leerOrigen(parametros.get(PARAMETROS_EXPLORAR.origen)),
  }
}

// Cadena de consulta con el «?» inicial, o vacía si no hay filtros.
export function escribirFiltros(filtros: FiltrosExplorar): string {
  const parametros = new URLSearchParams()
  if (filtros.busqueda !== '') parametros.set(PARAMETROS_EXPLORAR.busqueda, filtros.busqueda)
  if (filtros.sectorId !== null)
    parametros.set(PARAMETROS_EXPLORAR.sector, String(filtros.sectorId))
  if (filtros.origen !== null) parametros.set(PARAMETROS_EXPLORAR.origen, filtros.origen)
  const texto = parametros.toString()
  return texto === '' ? '' : `?${texto}`
}

export function hayFiltros(filtros: FiltrosExplorar): boolean {
  return (
    normalizarTexto(filtros.busqueda) !== '' || filtros.sectorId !== null || filtros.origen !== null
  )
}
