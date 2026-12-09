// NOMBRES LEGIBLES DE LOS SITIOS WEB QUE SON FUENTE DE LA HISTORIA Y LOS DATOS CURIOSOS DE UNA ESPECIE.
// La clave es el dominio (sin «www.»); vale también para sus subdominios (`es.wikipedia.org` → Wikipedia).
// Un dominio que no está aquí se muestra tal cual, sin «www.».
export const NOMBRES_DE_SITIOS: Readonly<Record<string, string>> = {
  'wikipedia.org': 'Wikipedia',
  'powo.science.kew.org': 'Kew POWO',
  'kew.org': 'Royal Botanic Gardens, Kew',
  'serfor.gob.pe': 'SERFOR',
  'mobot.org': 'Missouri Botanical Garden',
  'tropicos.org': 'Tropicos (Missouri Botanical Garden)',
  'jis.gov.jm': 'Jamaica Information Service',
  'treesandshrubsonline.org': 'Trees and Shrubs Online',
  'actualidadambiental.pe': 'Actualidad Ambiental',
  'ecured.cu': 'EcuRed',
  'mongabay.com': 'Mongabay',
  'iucnredlist.org': 'Lista Roja de la UICN',
  'gbif.org': 'GBIF',
  'inaturalist.org': 'iNaturalist',
}

// Hasta cuántos caracteres puede tener lo que va antes de los dos puntos para tomarlo como nombre del sitio
export const LARGO_MAXIMO_NOMBRE_DE_SITIO = 60
