// EASTER EGG DEL ÁRBOL PIXELADO: al cambiar de página hay una probabilidad muy baja de que salga el
// árbol centrado sobre fondo oscuro con su música. Se cierra solo a los 10 s; antes, con Escape o al navegar.

// Probabilidad de que salga en cada cambio de página: 0,777 % (0,00777). Es la única perilla.
export const PROBABILIDAD_EASTER_EGG = 0.00777

// Cuánto se muestra: exactamente 10 s, sin depender de la duración ni del loop del GIF
export const EASTER_EGG_DURACION_MS = 10000

// El versículo que se lee mientras se muestra (texto y cita; la versión se anota junto a la cita)
export const EASTER_EGG_VERSICULO = {
  texto:
    'Mira que te mando que te esfuerces y seas valiente; no temas ni desmayes, porque Jehová tu Dios estará contigo en dondequiera que vayas.',
  cita: 'Josué 1:9',
  version: 'Reina-Valera 1960',
  idioma: 'es',
} as const

// Tecla que lo cierra antes de tiempo
export const EASTER_EGG_TECLA_CERRAR = 'Escape'

export const EASTER_EGG = {
  // Volumen de la música (0 a 1): moderado, para que no asuste
  volumen: 0.4,
  // El árbol se escala hasta este porcentaje del alto de la ventana (nunca pasa de su ancho útil)
  alturaMaximaVh: 40,
  // Ancho máximo del árbol en el celular, como porcentaje del ancho de la ventana
  anchoMaximoVw: 90,
  // Lo que anuncia un lector de pantalla al salir la capa
  descripcion:
    'Un árbol pixelado centrado, con música de fondo. Se cierra solo; pulsa Escape para cerrarlo antes.',
  // Mientras no se dibuja el primer cuadro quieto, se ve la imagen tal cual
  contexto2d: '2d',
} as const
