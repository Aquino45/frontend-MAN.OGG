// Vistas del mapa sobre la geografía real (satélite y calles): textos, atribución y medidas.
// La clave y las URL de los servicios salen del entorno (`config/entorno.ts`).

// Satélite: teselas de Esri World Imagery con clave (se agrega como `token`). Calles: las teselas
// estándar de OpenStreetMap, que no piden clave (sirve la misma atribución que ya lleva el pie).
export const SATELITE_URL_TESELAS_POR_DEFECTO =
  'https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
export const CALLES_URL_TESELAS_POR_DEFECTO = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
export const SATELITE_PARAMETRO_CLAVE = 'token'
export const SATELITE_TAMANO_TESELA_PX = 256
export const SATELITE_ZOOM_MAXIMO = 19

// Las dos bases sobre las que se dibujan los sectores y los árboles
export const BASES_MAPA_REAL = ['calles', 'satelite'] as const
export type BaseMapaReal = (typeof BASES_MAPA_REAL)[number]

// Orden de los botones del selector: primero la foto satelital, al final el mapa ilustrado
export const VISTAS_MAPA = ['satelite', 'calles', 'ilustrado'] as const
export type VistaMapaTipo = (typeof VISTAS_MAPA)[number]
// Con la clave de Esri el mapa abre en el satélite; sin ella no existe y abre en el ilustrado
export const VISTA_MAPA_POR_DEFECTO: VistaMapaTipo = 'satelite'
export const VISTA_MAPA_RESPALDO: VistaMapaTipo = 'ilustrado'

// Atribución obligatoria de Esri y de los proveedores de cada capa (texto por confirmar con los
// términos del servicio).
// El crédito de OpenStreetMap va visible en las dos vistas: son las calles y, en el satélite, los
// contornos de los sectores.
export const ATRIBUCION_OSM = '© OpenStreetMap'
export const ENLACE_ATRIBUCION_OSM = 'https://www.openstreetmap.org/copyright'
export const ATRIBUCION_POR_BASE: Record<BaseMapaReal, string> = {
  satelite: 'Esri, Maxar, Earthstar Geographics y la comunidad de usuarios de GIS',
  calles: ATRIBUCION_OSM,
}
export const ENLACE_ATRIBUCION_POR_BASE: Record<BaseMapaReal, string> = {
  satelite: 'https://www.esri.com/',
  calles: ENLACE_ATRIBUCION_OSM,
}

// Márgenes del encuadre en píxeles (el mapa se acerca a un sector con este aire)
export const SATELITE_MARGEN_CAMPUS_PX = 48
export const SATELITE_MARGEN_SECTOR_PX = 32
export const SATELITE_DURACION_VUELO_MS = 800

// Sectores: igual que el mapa ilustrado, límite continuo si es real y punteado si es provisional
export const SATELITE_OPACIDAD_RELLENO_SECTOR = 0.25
export const SATELITE_OPACIDAD_RELLENO_ACTIVO = 0.3
export const SATELITE_GROSOR_BORDE_SECTOR = 2
export const SATELITE_GROSOR_CONTORNO_EXTRA = 3
export const SATELITE_GROSOR_BORDE_ACTIVO = 4
export const SATELITE_TRAZO_PROVISIONAL: number[] = [2, 2]

// Árboles: marcadores HTML con el mismo punto del mapa ilustrado. Radio del punto común, en px de
// pantalla (la estrella del destacado sale de él, con la misma escala que en el ilustrado)
export const SATELITE_RADIO_PUNTO_PX = 6
// Margen alrededor del punto para acertar a un árbol con el mouse o el dedo, en px de pantalla
export const SATELITE_TOLERANCIA_CLIC_PX = 8
// Clase del elemento de cada marcador de árbol (la misma que usa `satelite.estilos.css`)
export const SATELITE_CLASE_MARCADOR_ARBOL = 'marcador-arbol'

// Lo que el mapa real le avisa a quien lo usa: se está creando, ya cargó o no pudo cargar
export type EstadoMapaReal = 'cargando' | 'listo' | 'fallo'

// Carga robusta. Plazo máximo para que el mapa llegue a mostrarse; pasado ese tiempo se avisa
export const SATELITE_PLAZO_CARGA_MS = 20_000
// Una tesela que falla por algo pasajero se vuelve a pedir: cuántas veces, y la espera del primer
// reintento (cada uno espera el doble que el anterior)
export const SATELITE_REINTENTOS_TESELAS = 3
export const SATELITE_ESPERA_REINTENTO_MS = 1_000
// Estados HTTP con los que el servicio dice que no acepta la clave: volver a pedir no lo arregla
export const SATELITE_ESTADOS_CLAVE_RECHAZADA: readonly number[] = [401, 403]
// Satélite: si en este tiempo no se ve ninguna tesela, el mapa cae al ilustrado con un aviso. Es más
// corto que el plazo de arriba, que sigue valiendo para Calles.
export const SATELITE_PLAZO_FALLBACK_MS = 6_000
// Por qué el mapa no pudo cargar (cada causa tiene su texto en TEXTOS_SATELITE.fallos)
export const FALLOS_MAPA_REAL = ['sin-webgl', 'clave', 'sin-conexion', 'lento', 'otro'] as const
export type FalloMapaReal = (typeof FALLOS_MAPA_REAL)[number]

// Nombres internos de las fuentes y capas de MapLibre
export const SATELITE_FUENTE_IMAGEN = 'imagen'
export const SATELITE_FUENTE_SECTORES = 'sectores'
export const SATELITE_CAPA_IMAGEN = 'imagen'
export const SATELITE_CAPA_RELLENO = 'sectores-relleno'
export const SATELITE_CAPA_BORDE = 'sectores-borde'
export const SATELITE_CAPA_BORDE_PROVISIONAL = 'sectores-borde-provisional'
export const SATELITE_CAPA_CONTORNO = 'sectores-contorno'

export const TEXTOS_SATELITE = {
  grupoVista: 'Vista del mapa',
  ilustrado: 'Ilustrado',
  calles: 'Calles',
  satelite: 'Satélite',
  etiquetaMapa: {
    calles: 'Mapa de calles del campus',
    satelite: 'Mapa satelital del campus',
  },
  listaSectores: 'Sectores del campus',
  cargando: {
    calles: 'Cargando el mapa de calles',
    satelite: 'Cargando el mapa satelital',
  },
  errorTitulo: {
    calles: 'No pudimos cargar el mapa de calles.',
    satelite: 'No pudimos cargar el mapa satelital.',
  },
  // Qué pasó y qué se puede hacer, para alguien que no sabe de mapas ni de redes
  fallos: {
    'sin-webgl':
      'Este navegador o este equipo no puede dibujar este tipo de mapa. El mapa ilustrado funciona igual y muestra los mismos árboles.',
    clave:
      'El servicio que nos da las imágenes no aceptó el pedido. No es un problema de tu equipo: avisa a quien administra el sitio y, mientras tanto, usa el mapa ilustrado.',
    'sin-conexion':
      'Parece que no hay conexión a internet, o está muy inestable. Revisa tu conexión y prueba de nuevo.',
    lento:
      'Está tardando más de lo normal, quizá por una conexión lenta. Prueba de nuevo o usa el mapa ilustrado, que no necesita descargar imágenes.',
    otro: 'Prueba de nuevo o usa el mapa ilustrado.',
  },
  // Aviso al caer del satélite al ilustrado (se anuncia sin quitar el foco de donde esté)
  avisoCaidaSatelite: 'El satélite no está disponible, mostrando el mapa ilustrado',
  reintentar: 'Reintentar',
  verIlustrado: 'Ver el mapa ilustrado',
  atribucionEtiqueta: 'Mapa base',
  contornos: 'Contornos de los sectores:',
} as const
