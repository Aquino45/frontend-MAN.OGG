// Las hojas que caen detrás del versículo del easter egg: 12 hojas de 3 formas y 4 tonos (verdes y ocres de los tokens
// del tema), con tiempos y retardos distintos. Todas terminan dentro de EASTER_EGG_DURACION_MS: retardo + duración
// nunca pasa de 10 s. Agregar o quitar una hoja es agregar o quitar una fila.

// Trazos SVG (caja de 24 × 24) de las 3 formas: ovada, alargada y de punta curva
export const FORMAS_HOJA = [
  'M12 2C6 6 4 12 6 18c2 3 5 4 6 4s4-1 6-4c2-6 0-12-6-16z',
  'M12 1c3 4 5 9 4 14-1 4-3 7-4 8-1-1-3-4-4-8-1-5 1-10 4-14z',
  'M3 21C3 11 9 4 21 3c0 11-6 18-18 18z',
] as const

// Cada tono es una clase `easteregg__hoja--<tono>` que lee su color de los tokens
export const TONOS_HOJA = ['verde', 'oliva', 'ocre', 'ambar'] as const
export type TonoHoja = (typeof TONOS_HOJA)[number]

export interface HojaEasterEgg {
  // Índice en FORMAS_HOJA
  forma: number
  tono: TonoHoja
  // Dónde empieza arriba, en % del ancho de la capa
  izquierdaPct: number
  tamanoRem: number
  // Cuánto tarda en caer y cuánto espera antes de empezar
  duracionS: number
  retardoS: number
  // Hacia dónde la lleva el viento mientras cae (vw; positivo = a la derecha)
  derivaVw: number
  // Balanceo de lado a lado (rem) y giro (grados)
  balanceoRem: number
  giroGrados: number
}

export const HOJAS_EASTER_EGG: readonly HojaEasterEgg[] = [
  {
    forma: 0,
    tono: 'verde',
    izquierdaPct: 4,
    tamanoRem: 1.6,
    duracionS: 7.5,
    retardoS: 0,
    derivaVw: 22,
    balanceoRem: 1.4,
    giroGrados: 40,
  },
  {
    forma: 2,
    tono: 'ocre',
    izquierdaPct: 13,
    tamanoRem: 2.2,
    duracionS: 8.5,
    retardoS: 1.2,
    derivaVw: 18,
    balanceoRem: 2,
    giroGrados: 55,
  },
  {
    forma: 1,
    tono: 'oliva',
    izquierdaPct: 22,
    tamanoRem: 1.4,
    duracionS: 6.5,
    retardoS: 0.4,
    derivaVw: 26,
    balanceoRem: 1.2,
    giroGrados: 35,
  },
  {
    forma: 0,
    tono: 'ambar',
    izquierdaPct: 31,
    tamanoRem: 1.8,
    duracionS: 7.6,
    retardoS: 2.1,
    derivaVw: 20,
    balanceoRem: 1.8,
    giroGrados: 60,
  },
  {
    forma: 2,
    tono: 'verde',
    izquierdaPct: 40,
    tamanoRem: 2.4,
    duracionS: 7,
    retardoS: 0.8,
    derivaVw: 24,
    balanceoRem: 2.2,
    giroGrados: 45,
  },
  {
    forma: 1,
    tono: 'ocre',
    izquierdaPct: 48,
    tamanoRem: 1.5,
    duracionS: 8.8,
    retardoS: 1.0,
    derivaVw: 16,
    balanceoRem: 1.5,
    giroGrados: 50,
  },
  {
    forma: 0,
    tono: 'oliva',
    izquierdaPct: 57,
    tamanoRem: 2,
    duracionS: 6.8,
    retardoS: 0.2,
    derivaVw: 25,
    balanceoRem: 1.6,
    giroGrados: 38,
  },
  {
    forma: 2,
    tono: 'ambar',
    izquierdaPct: 65,
    tamanoRem: 1.7,
    duracionS: 7.8,
    retardoS: 1.6,
    derivaVw: 19,
    balanceoRem: 2,
    giroGrados: 65,
  },
  {
    forma: 1,
    tono: 'verde',
    izquierdaPct: 73,
    tamanoRem: 2.1,
    duracionS: 9,
    retardoS: 0.6,
    derivaVw: 15,
    balanceoRem: 1.3,
    giroGrados: 42,
  },
  {
    forma: 0,
    tono: 'ocre',
    izquierdaPct: 81,
    tamanoRem: 1.5,
    duracionS: 7.2,
    retardoS: 2.4,
    derivaVw: 21,
    balanceoRem: 1.7,
    giroGrados: 58,
  },
  {
    forma: 2,
    tono: 'oliva',
    izquierdaPct: 89,
    tamanoRem: 1.9,
    duracionS: 8.2,
    retardoS: 1.4,
    derivaVw: 17,
    balanceoRem: 2.1,
    giroGrados: 48,
  },
  {
    forma: 1,
    tono: 'ambar',
    izquierdaPct: 96,
    tamanoRem: 1.3,
    duracionS: 6.2,
    retardoS: 3.0,
    derivaVw: 23,
    balanceoRem: 1.1,
    giroGrados: 70,
  },
]
