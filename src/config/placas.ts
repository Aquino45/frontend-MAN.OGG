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

// La sesión de administración dura lo que la pestaña: solo sessionStorage
export const CLAVE_SESION_ADMIN = 'censo.sesion-admin'
// Largos máximos de las credenciales, los del contrato
export const LARGO_MAXIMO_USUARIO = 150
export const LARGO_MAXIMO_CLAVE = 128

export const LARGO_MAXIMO_CODIGO = 40
export const LARGO_MAXIMO_NOMBRE = 65
export const FILAS_LISTA_ARBOLES = 8

export const TEXTOS_PLACAS = {
  titulo: 'Placas de madera',
  nota: 'Aparecen los árboles publicados y en revisión de cada sector, ubicados o no. No salen los muertos ni los de la papelera.',
  acceso: 'Entra con tu cuenta del panel de administración.',
  usuario: 'Usuario',
  clave: 'Contraseña',
  entrar: 'Entrar',
  entrando: 'Entrando…',
  salir: 'Cerrar sesión',
  sesionDe: 'Sesión de',
  credencialesIncorrectas: 'Usuario o contraseña incorrectos.',
  sinAcceso: 'Esta cuenta no tiene acceso de administración.',
  demasiadosIntentos: 'Demasiados intentos. Espera unos minutos y vuelve a probar.',
  errorDeAcceso: 'No pudimos iniciar sesión. Vuelve a intentarlo.',
  sesionVencida: 'La sesión venció. Vuelve a entrar.',
  sesionRechazada: 'La sesión ya no es válida. Vuelve a entrar.',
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
  codigoFueraDelListado:
    'Ese código no está en el listado del sector: el QR puede llevar a una ficha que no existe.',
  codigoEnRevision: 'Árbol en revisión: su QR dará 404 hasta que se publique.',
  codigoSinUbicar: 'Árbol sin ubicar: no sale en el mapa.',
  marcaEnRevision: 'en revisión',
  marcaSinUbicar: 'sin ubicar',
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
  faltantes: 'No están en el listado del sector (sin registro, muertos o en la papelera):',
  enRevision: 'En revisión (su QR dará 404 hasta que se publiquen):',
  sinUbicar: 'Sin ubicar (no salen en el mapa):',
  sectorSinArboles: 'Este sector no tiene árboles para placas.',
  sinNombre: 'Sin nombre común en los datos (la placa sale sin nombre):',
  generarZip: 'Generar y descargar .zip',
  progreso: 'Progreso de la generación',
  listo: 'Descarga lista.',
} as const
