// EASTER EGG DEL ÁRBOL PIXELADO: al cambiar de página hay una probabilidad muy baja de que salga el
// árbol centrado sobre fondo oscuro con su música. Para salir basta recargar la página.

// Probabilidad de que salga en cada cambio de página: 0,05 % (0,0005). Es la única perilla.
export const PROBABILIDAD_EASTER_EGG = 0.0005

export const EASTER_EGG = {
  // Volumen de la música (0 a 1): moderado, para que no asuste
  volumen: 0.4,
  // El árbol se escala hasta este porcentaje del alto de la ventana (nunca pasa de su ancho útil)
  alturaMaximaVh: 40,
  // Ancho máximo del árbol en el celular, como porcentaje del ancho de la ventana
  anchoMaximoVw: 90,
  // Lo que anuncia un lector de pantalla al salir la capa
  descripcion: 'Un árbol pixelado centrado, con música de fondo. Recarga la página para salir.',
  // Mientras no se dibuja el primer cuadro quieto, se ve la imagen tal cual
  contexto2d: '2d',
} as const
