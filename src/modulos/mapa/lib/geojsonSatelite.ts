// Datos del mapa satelital: encuadres, la colección GeoJSON de los sectores y la URL de las teselas.
// Todo sale de los datos del contrato (lon/lat WGS84), igual que el mapa ilustrado, así que ambos
// caen en el mismo sitio.
import type { FeatureCollection, Polygon } from 'geojson'
import type { SectorFeature } from '@/api/cliente'
import { SATELITE_PARAMETRO_CLAVE } from '@/config/satelite'
import { indiceColorDeSector } from './colorSector'
import { puntoEtiqueta } from './proyectar'

// [[oeste, sur], [este, norte]]
export type Limites = [[number, number], [number, number]]

function limitesDe(sectores: readonly SectorFeature[]): Limites | null {
  const posiciones = sectores.flatMap((sector) => sector.geometry.coordinates.flat())
  if (posiciones.length === 0) return null
  const longitudes = posiciones.map(([longitud]) => longitud)
  const latitudes = posiciones.map(([, latitud]) => latitud)
  return [
    [Math.min(...longitudes), Math.min(...latitudes)],
    [Math.max(...longitudes), Math.max(...latitudes)],
  ]
}

export function limitesDeSectores(sectores: readonly SectorFeature[]): Limites | null {
  return limitesDe(sectores)
}

export function limitesDeSector(
  sectores: readonly SectorFeature[],
  sectorId: number,
): Limites | null {
  return limitesDe(sectores.filter((sector) => sector.id === sectorId))
}

// [longitud, latitud] donde va el nombre del sector: el mismo criterio que la etiqueta del mapa
// ilustrado (el centroide, o el centro del tramo más ancho si el polígono es cóncavo).
export function posicionEtiqueta(sector: SectorFeature): [number, number] {
  const anillo = sector.geometry.coordinates[0].map(([x, y]) => ({ x, y }))
  const punto = puntoEtiqueta(anillo)
  return [punto.x, punto.y]
}

export interface PropiedadesSectorMapa {
  id: number
  nombre: string
  provisional: boolean
  activo: boolean
  // Posición de su color en la paleta de los sectores (sale del id)
  indiceColor: number
}

export function coleccionSectores(
  sectores: readonly SectorFeature[],
  sectorActivo: number | null,
): FeatureCollection<Polygon, PropiedadesSectorMapa> {
  return {
    type: 'FeatureCollection',
    features: sectores.map((sector) => ({
      type: 'Feature',
      id: sector.id,
      geometry: sector.geometry,
      properties: {
        id: sector.id,
        nombre: sector.properties.nombre,
        provisional: sector.properties.provisional,
        activo: sector.id === sectorActivo,
        indiceColor: indiceColorDeSector(sector.id),
      },
    })),
  }
}

export function urlTeselasConClave(urlTeselas: string, clave: string): string {
  const separador = urlTeselas.includes('?') ? '&' : '?'
  return `${urlTeselas}${separador}${SATELITE_PARAMETRO_CLAVE}=${encodeURIComponent(clave)}`
}
