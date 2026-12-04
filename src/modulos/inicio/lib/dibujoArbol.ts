// Dibujo del árbol de la portada sobre una rejilla de 48 x 48 celdas: una copa de nubes asimétrica
// en lóbulos redondeados en escalón, con varias tonalidades de verde (sombra atrás y bajo cada lóbulo,
// tono medio al frente, motas de hoja y luces arriba a la izquierda), salientes a los lados y hojas
// sueltas alrededor; un tronco con ramas, veteado y raíces que se abren desde una base ancha, sobre
// una sombra de suelo. El contorno de 1 celda de la copa y el borde del tronco se calculan desde la
// silueta (ver piezasArbol.ts), no se dibujan a mano.
// Cada pixel tiene intención: nada de celdas al azar. Los cuadros del reposo son la misma copa
// con algunos lóbulos, luces y hojas sueltas corridos una celda.
import type { Lobulo, Tramo } from '@/compartido/rasterizarPixel'

export const LADO_REJILLA_ARBOL = 48

// Corrimiento de una pieza en celdas: [dx, dy]
export type Corrimiento = readonly [number, number]

// Pastilla horizontal de 2 filas: la de arriba, una celda más corta de cada lado
export function pastilla(x: number, y: number, ancho: number): readonly Tramo[] {
  return [
    [y, x + 1, ancho - 2],
    [y + 1, x, ancho],
  ]
}

export interface DibujoArbol {
  atras: readonly Lobulo[]
  frente: readonly Lobulo[]
  // Posiciones, dentro de `frente`, de los lóbulos que llevan una línea de sombra debajo
  sombrasBajo: readonly number[]
  // Posiciones, dentro de `frente`, de los lóbulos de arriba: se corren hacia el cursor
  frenteArriba: readonly number[]
  salientes: readonly Lobulo[]
  // Motas de hoja (tono claro), un grupo por lóbulo del frente: se corren con su lóbulo
  motas: readonly (readonly Tramo[])[]
  luces: readonly (readonly Tramo[])[]
  // Posiciones, dentro de `luces`, de las luces de los lóbulos de arriba
  lucesArriba: readonly number[]
  // Hojas sueltas alrededor de la copa (cada una es una pastilla chica)
  sueltas: readonly (readonly Tramo[])[]
  tronco: readonly Tramo[]
  ramas: readonly Tramo[]
  raices: readonly Tramo[]
  // Veteado de la corteza: vetas verticales y nudos, dentro del cuerpo
  vetas: readonly Tramo[]
  suelo: Lobulo
}

export const DIBUJO_ARBOL: DibujoArbol = {
  atras: [
    [3, 14, 17, 14, 4],
    [11, 22, 20, 10, 4],
    [22, 23, 22, 7, 3],
    [7, 9, 14, 8, 3],
    [30, 27, 8, 4, 2],
    [13, 30, 7, 3, 1],
  ],
  frente: [
    [17, 4, 16, 12, 4],
    [28, 8, 18, 13, 4],
    [11, 12, 20, 13, 4],
    [27, 19, 18, 9, 2],
    [16, 23, 15, 7, 3],
  ],
  sombrasBajo: [0, 2, 1],
  frenteArriba: [0, 1],
  salientes: [
    [1, 18, 13, 4, 2],
    [39, 14, 8, 3, 2],
  ],
  motas: [
    [
      [8, 19, 4],
      [9, 21, 3],
      [7, 25, 4],
      [11, 18, 3],
      [12, 22, 4],
      [10, 27, 3],
      [13, 25, 3],
    ],
    [
      [12, 32, 4],
      [13, 34, 3],
      [11, 38, 4],
      [15, 31, 3],
      [16, 36, 4],
      [14, 41, 3],
      [18, 38, 3],
    ],
    [
      [15, 13, 4],
      [16, 15, 3],
      [18, 12, 3],
      [19, 17, 4],
      [21, 14, 3],
      [17, 22, 4],
      [20, 24, 4],
      [22, 19, 3],
    ],
    [
      [22, 29, 4],
      [23, 31, 3],
      [24, 36, 4],
      [25, 40, 3],
      [21, 38, 3],
    ],
    [
      [25, 18, 3],
      [26, 22, 4],
      [27, 26, 3],
    ],
  ],
  luces: [
    pastilla(19, 6, 6),
    pastilla(31, 10, 5),
    pastilla(14, 14, 6),
    pastilla(5, 19, 4),
    pastilla(30, 21, 5),
    pastilla(18, 24, 4),
  ],
  lucesArriba: [0, 1],
  sueltas: [
    pastilla(4, 4, 4),
    pastilla(40, 4, 4),
    pastilla(1, 11, 4),
    pastilla(41, 31, 4),
    pastilla(3, 35, 4),
  ],
  tronco: [
    [29, 22, 7],
    [30, 22, 7],
    [31, 21, 8],
    [32, 21, 8],
    [33, 22, 7],
    [34, 22, 7],
    [35, 21, 8],
    [36, 21, 8],
    [37, 20, 10],
    [38, 19, 12],
    [39, 18, 14],
    [40, 16, 18],
  ],
  ramas: [
    [36, 16, 5],
    [35, 14, 4],
    [34, 12, 4],
    [33, 10, 3],
    [36, 29, 5],
    [35, 31, 4],
    [34, 34, 4],
    [33, 37, 3],
  ],
  raices: [
    [41, 13, 7],
    [42, 10, 5],
    [43, 7, 4],
    [44, 5, 3],
    [41, 28, 7],
    [42, 33, 5],
    [43, 37, 4],
    [44, 40, 3],
    [41, 22, 5],
    [42, 23, 3],
    [43, 23, 2],
    [41, 17, 4],
    [42, 16, 3],
    [43, 15, 2],
  ],
  vetas: [
    [31, 24, 1],
    [32, 24, 1],
    [33, 25, 1],
    [34, 25, 1],
    [35, 23, 1],
    [36, 23, 1],
    [37, 26, 1],
    [38, 27, 1],
    [38, 22, 1],
    [39, 24, 1],
    [34, 27, 2],
    [35, 27, 2],
    [40, 21, 1],
    [40, 29, 1],
  ],
  suelo: [4, 43, 40, 4, 4],
}

// Corrimientos de cada cuadro del reposo, en el orden de las listas del dibujo. El cuadro base
// (sin corrimientos) no se lista. Nunca se mueve una fila sola: se mueven lóbulos, luces y hojas
// enteros (las motas siguen a su lóbulo).
export interface CuadroReposo {
  atras: readonly Corrimiento[]
  frente: readonly Corrimiento[]
  salientes: readonly Corrimiento[]
  luces: readonly Corrimiento[]
  sueltas: readonly Corrimiento[]
}

const QUIETO: Corrimiento = [0, 0]

export const CUADROS_REPOSO: readonly CuadroReposo[] = [
  {
    atras: [QUIETO, QUIETO, QUIETO, QUIETO, QUIETO, QUIETO],
    frente: [[0, 1], QUIETO, QUIETO, QUIETO, QUIETO],
    salientes: [QUIETO, [1, 0]],
    luces: [[1, 0], [1, 0], QUIETO, QUIETO, QUIETO, QUIETO],
    sueltas: [[1, 0], [-1, 0], QUIETO, [0, 1], QUIETO],
  },
  {
    atras: [[-1, 0], QUIETO, QUIETO, QUIETO, QUIETO, QUIETO],
    frente: [[-1, 0], QUIETO, [-1, 0], QUIETO, QUIETO],
    salientes: [[-1, 0], QUIETO],
    luces: [QUIETO, [0, 1], [1, 0], [0, -1], QUIETO, QUIETO],
    sueltas: [QUIETO, QUIETO, [1, 0], [0, 1], [1, 0]],
  },
  {
    atras: [QUIETO, QUIETO, QUIETO, QUIETO, QUIETO, [1, 0]],
    frente: [QUIETO, QUIETO, QUIETO, QUIETO, [1, 0]],
    salientes: [QUIETO, [1, 0]],
    luces: [[0, 1], QUIETO, [-1, 0], [1, 0], QUIETO, QUIETO],
    sueltas: [[-1, 0], [0, 1], QUIETO, QUIETO, [-1, 0]],
  },
]
