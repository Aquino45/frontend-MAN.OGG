// Generador de placas de madera: medidas del dibujo sobre la imagen base, QR, archivos y textos.

// Lienzo de la placa (px) y esquina redondeada
export const PLACA_LIENZO = { ancho: 980, alto: 1480, radio: 75 } as const
// Desde dónde se recorta la imagen base; las coordenadas de abajo son las de la imagen
export const PLACA_RECORTE = { x: 22, y: 29 } as const

// Renglones de texto. `SIZE` se reemplaza por el tamaño, que baja hasta que el texto quepa.
export const PLACA_CODIGO = {
  x: 512,
  y: 411,
  anchoMaximo: 750,
  tamano: 93,
  fuente: 'bold SIZEpx Arial',
} as const
export const PLACA_NOMBRE = {
  x: 512,
  y: 527,
  anchoMaximo: 836,
  tamano: 51,
  fuente: 'italic SIZEpx Georgia',
} as const
export const PLACA_TAMANO_MINIMO = 10

export const PLACA_RECUADRO_QR = { x: 329, y: 591, ancho: 365, alto: 367, radio: 17 } as const
export const PLACA_QR = { centroX: 512, centroY: 775, lado: 317 } as const
// Margen en módulos y corrección de errores «Q»: la placa va a la intemperie y se ensucia
export const OPCIONES_QR = { margin: 2, errorCorrectionLevel: 'Q' } as const

// Tokens (tokens.css) de los colores que se pintan en el lienzo
export const TOKEN_PLACA_TINTA = '--placa-tinta'
export const TOKEN_PLACA_FONDO_QR = '--placa-qr-fondo'

export const PREFIJO_ARCHIVO_PLACA = 'Placa-'
export const PREFIJO_ARCHIVO_ZIP = 'Placas-'
// Espera antes de liberar la URL de una descarga (ms)
export const ESPERA_LIBERAR_DESCARGA_MS = 5000

export const LARGO_MAXIMO_CODIGO = 40
export const LARGO_MAXIMO_NOMBRE = 65
export const FILAS_LISTA_ARBOLES = 8

export const TEXTOS_PLACAS = {
  titulo: 'Placas de madera',
  nota: 'Solo aparecen los árboles publicados en el mapa.',
  faltaUrlSitio:
    'Falta VITE_URL_SITIO (la dirección pública del sitio, con http o https). Sin ella no se puede armar el QR.',
  cargando: 'Cargando los árboles…',
  errorDatos: 'No pudimos cargar los árboles.',
  errorBase: 'No pudimos cargar la imagen de la placa.',
  errorGenerar: 'No pudimos generar la placa. Vuelve a intentarlo.',
  individual: 'Placa individual',
  bloque: 'Placas en bloque',
  buscar: 'Buscar árbol por código o nombre',
  lista: 'Árbol',
  sinCoincidencias: 'Ningún árbol coincide con la búsqueda.',
  codigo: 'Código del árbol',
  nombre: 'Nombre del árbol',
  codigoSinFicha: 'Ese código no está publicado: el QR llevará a una ficha que no existe.',
  enlaceQr: 'El QR apunta a',
  vistaPrevia: 'Vista previa de la placa',
  descargarPng: 'Descargar PNG',
  sector: 'Sector',
  desde: 'Desde (por ejemplo A034)',
  hasta: 'Hasta (por ejemplo A234)',
  rangoIncompleto: 'Escribe el primer y el último código del rango.',
  rangoFormato: 'Cada código es una letra opcional y hasta 3 dígitos, como A034 o 262.',
  rangoLetras: 'Los dos extremos deben llevar la misma letra.',
  rangoInvertido: 'El primer código no puede ser mayor que el último.',
  placasPorGenerar: 'Placas por generar:',
  faltantes:
    'No existen en los datos publicados (en revisión, muertos, sin ubicar o sin registro):',
  sinNombre: 'Sin nombre común en los datos (la placa sale sin nombre):',
  generarZip: 'Generar y descargar .zip',
  progreso: 'Progreso de la generación',
  listo: 'Descarga lista.',
} as const
