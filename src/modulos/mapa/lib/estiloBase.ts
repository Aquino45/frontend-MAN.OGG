// Estilo con el que nace el mapa de calles o el satelital: solo la imagen de fondo (teselas raster).
// Los sectores se agregan encima cuando el mapa carga.
import type { StyleSpecification } from 'maplibre-gl'
import {
  SATELITE_CAPA_IMAGEN,
  SATELITE_FUENTE_IMAGEN,
  SATELITE_TAMANO_TESELA_PX,
  SATELITE_ZOOM_MAXIMO,
} from '@/config/satelite'
import { urlTeselasConClave } from './geojsonSatelite'

interface BaseDelMapa {
  urlTeselas: string
  // null en las calles (no la piden): la dirección va tal cual
  clave: string | null
}

// Las direcciones de las teselas de la base, con la clave si la base la pide
export function teselasDeLaBase({ urlTeselas, clave }: BaseDelMapa): string[] {
  return [clave ? urlTeselasConClave(urlTeselas, clave) : urlTeselas]
}

export function estiloDeLaBase(base: BaseDelMapa): StyleSpecification {
  return {
    version: 8,
    sources: {
      [SATELITE_FUENTE_IMAGEN]: {
        type: 'raster',
        tiles: teselasDeLaBase(base),
        tileSize: SATELITE_TAMANO_TESELA_PX,
        maxzoom: SATELITE_ZOOM_MAXIMO,
      },
    },
    layers: [{ id: SATELITE_CAPA_IMAGEN, type: 'raster', source: SATELITE_FUENTE_IMAGEN }],
  }
}
