// Capas del mapa sobre la geografía real (calles o satélite): la base, los sectores y sus colores.
// Igual que el mapa ilustrado: límite continuo si el sector es real y punteado si es provisional.
// Los árboles no son capas: son marcadores HTML con el mismo punto del mapa ilustrado.
import type {
  ExpressionSpecification,
  FilterSpecification,
  Map as MapaMapLibre,
  StyleSpecification,
} from 'maplibre-gl'
import {
  SATELITE_CAPA_BORDE,
  SATELITE_CAPA_BORDE_PROVISIONAL,
  SATELITE_CAPA_CONTORNO,
  SATELITE_CAPA_IMAGEN,
  SATELITE_CAPA_RELLENO,
  SATELITE_FUENTE_IMAGEN,
  SATELITE_FUENTE_SECTORES,
  SATELITE_GROSOR_BORDE_ACTIVO,
  SATELITE_GROSOR_BORDE_SECTOR,
  SATELITE_GROSOR_CONTORNO_EXTRA,
  SATELITE_OPACIDAD_RELLENO_ACTIVO,
  SATELITE_OPACIDAD_RELLENO_SECTOR,
  SATELITE_TAMANO_TESELA_PX,
  SATELITE_TRAZO_PROVISIONAL,
  SATELITE_ZOOM_MAXIMO,
} from '@/config/satelite'
import {
  leerColoresSatelite,
  lectorDeTokensDelDocumento,
  type ColoresSatelite,
} from '../lib/coloresSatelite'
import { coleccionSectores, urlTeselasConClave } from '../lib/geojsonSatelite'

const ES_PROVISIONAL: FilterSpecification = ['==', ['get', 'provisional'], true]
const NO_ES_PROVISIONAL: FilterSpecification = ['!=', ['get', 'provisional'], true]

// `clave` es null en las calles (no la piden): la dirección va tal cual
export function estiloDeLaBase(config: {
  clave: string | null
  urlTeselas: string
}): StyleSpecification {
  return {
    version: 8,
    sources: {
      [SATELITE_FUENTE_IMAGEN]: {
        type: 'raster',
        tiles: [
          config.clave ? urlTeselasConClave(config.urlTeselas, config.clave) : config.urlTeselas,
        ],
        tileSize: SATELITE_TAMANO_TESELA_PX,
        maxzoom: SATELITE_ZOOM_MAXIMO,
      },
    },
    layers: [{ id: SATELITE_CAPA_IMAGEN, type: 'raster', source: SATELITE_FUENTE_IMAGEN }],
  }
}

// Color de cada sector: busca en la paleta resuelta la posición que trae el sector (`indiceColor`)
function colorPorSector(paleta: string[]): ExpressionSpecification {
  return ['to-color', ['at', ['get', 'indiceColor'], ['literal', paleta]]]
}

export function agregarCapas(mapa: MapaMapLibre, colores: ColoresSatelite) {
  mapa.addSource(SATELITE_FUENTE_SECTORES, { type: 'geojson', data: coleccionSectores([], null) })
  mapa.addLayer({
    id: SATELITE_CAPA_RELLENO,
    type: 'fill',
    source: SATELITE_FUENTE_SECTORES,
    paint: {
      'fill-color': colorPorSector(colores.sectores),
      'fill-opacity': [
        'case',
        ['get', 'activo'],
        SATELITE_OPACIDAD_RELLENO_ACTIVO,
        SATELITE_OPACIDAD_RELLENO_SECTOR,
      ],
    },
  })
  // Contorno oscuro bajo el borde de color: sobre la foto o las calles el color solo no se separa
  mapa.addLayer({
    id: SATELITE_CAPA_CONTORNO,
    type: 'line',
    source: SATELITE_FUENTE_SECTORES,
    paint: {
      'line-color': colores.contorno,
      'line-width': [
        'case',
        ['get', 'activo'],
        SATELITE_GROSOR_BORDE_ACTIVO + SATELITE_GROSOR_CONTORNO_EXTRA,
        SATELITE_GROSOR_BORDE_SECTOR + SATELITE_GROSOR_CONTORNO_EXTRA,
      ],
    },
  })
  const anchoDelBorde: ExpressionSpecification = [
    'case',
    ['get', 'activo'],
    SATELITE_GROSOR_BORDE_ACTIVO,
    SATELITE_GROSOR_BORDE_SECTOR,
  ]
  mapa.addLayer({
    id: SATELITE_CAPA_BORDE,
    type: 'line',
    source: SATELITE_FUENTE_SECTORES,
    filter: NO_ES_PROVISIONAL,
    paint: { 'line-color': colorPorSector(colores.sectores), 'line-width': anchoDelBorde },
  })
  mapa.addLayer({
    id: SATELITE_CAPA_BORDE_PROVISIONAL,
    type: 'line',
    source: SATELITE_FUENTE_SECTORES,
    filter: ES_PROVISIONAL,
    paint: {
      'line-color': colorPorSector(colores.sectores),
      'line-width': anchoDelBorde,
      'line-dasharray': SATELITE_TRAZO_PROVISIONAL,
    },
  })
}

export function aplicarColores(mapa: MapaMapLibre, colores: ColoresSatelite) {
  const colorDeSector = colorPorSector(colores.sectores)
  mapa.setPaintProperty(SATELITE_CAPA_RELLENO, 'fill-color', colorDeSector)
  mapa.setPaintProperty(SATELITE_CAPA_BORDE, 'line-color', colorDeSector)
  mapa.setPaintProperty(SATELITE_CAPA_BORDE_PROVISIONAL, 'line-color', colorDeSector)
  mapa.setPaintProperty(SATELITE_CAPA_CONTORNO, 'line-color', colores.contorno)
}

export function coloresActuales(): ColoresSatelite {
  return leerColoresSatelite(lectorDeTokensDelDocumento(document.documentElement))
}
