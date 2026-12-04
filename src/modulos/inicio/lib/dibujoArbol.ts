// Dibujo del árbol de la portada sobre una rejilla de 48 x 48 celdas: una copa redonda y abultada,
// casi tan alta como ancha, hecha de lóbulos grandes tipo nube, con varias tonalidades de verde
// (sombra atrás y bajo cada lóbulo, tono medio al frente, motas de hoja y luces arriba a la
// izquierda) y unas pocas hojas sueltas; un tronco alto y recto, más grueso arriba, con tres ramas
// que entran en la copa, raíces cortas y una sombra de suelo chica y suave. El contorno de 1 celda
// de la copa y el borde del tronco se calculan desde la silueta (ver piezasArbol.ts).
// Cada pixel tiene intención: nada de celdas al azar. Los cuadros del reposo son la misma copa
// con algunos lóbulos, luces y hojas sueltas corridos una celda.
import type { Lobulo, Tramo } from '@/compartido/rasterizarPixel'

export const LADO_REJILLA_ARBOL = 48

// Corrimiento de una pieza en celdas: [dx, dy]
export type Corrimiento = readonly [number, number]

// Hoja suelta: 4 celdas en diagonal (la de arriba, corrida una celda a la derecha)
export function hojaSuelta(x: number, y: number): readonly Tramo[] {
  return [
    [y, x + 1, 2],
    [y + 1, x, 2],
  ]
}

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
    [10, 20, 14, 9, 5],
    [22, 20, 16, 9, 5],
    [15, 23, 17, 6, 3],
  ],
  frente: [
    [15, 2, 17, 13, 6],
    [26, 5, 13, 12, 6],
    [9, 6, 13, 12, 6],
    [27, 14, 12, 12, 5],
    [9, 15, 12, 12, 5],
    [14, 13, 19, 14, 6],
  ],
  sombrasBajo: [0, 1, 2, 3, 4],
  frenteArriba: [0, 1, 2, 3, 4, 5],
  salientes: [],
  motas: [
    [
      [5, 22, 4],
      [6, 24, 3],
      [8, 19, 4],
      [9, 21, 3],
      [7, 26, 4],
      [10, 25, 3],
      [11, 18, 3],
      [4, 27, 3],
    ],
    [
      [9, 30, 4],
      [10, 32, 3],
      [8, 35, 3],
      [11, 28, 3],
      [12, 33, 4],
      [14, 30, 3],
      [13, 35, 3],
    ],
    [
      [10, 11, 4],
      [11, 13, 3],
      [12, 9, 3],
      [13, 15, 4],
      [15, 11, 3],
      [9, 15, 3],
    ],
    [
      [17, 29, 4],
      [18, 31, 3],
      [20, 34, 4],
      [21, 30, 3],
      [22, 35, 3],
      [16, 36, 3],
    ],
    [
      [18, 10, 4],
      [19, 12, 3],
      [21, 15, 4],
      [22, 10, 3],
      [24, 13, 3],
      [17, 15, 3],
    ],
    [
      [18, 19, 4],
      [19, 21, 3],
      [21, 25, 4],
      [22, 22, 3],
      [23, 27, 3],
      [25, 18, 3],
      [24, 24, 4],
      [16, 24, 3],
    ],
  ],
  luces: [
    pastilla(17, 4, 6),
    pastilla(28, 7, 5),
    pastilla(11, 8, 5),
    pastilla(29, 16, 5),
    pastilla(11, 17, 5),
    pastilla(16, 15, 6),
  ],
  lucesArriba: [0, 1, 2, 3, 4, 5],
  sueltas: [hojaSuelta(41, 8), hojaSuelta(5, 31)],
  tronco: [
    [29, 19, 9],
    [30, 19, 9],
    [31, 20, 8],
    [32, 20, 8],
    [33, 20, 7],
    [34, 21, 6],
    [35, 21, 6],
    [36, 21, 6],
    [37, 21, 6],
    [38, 21, 6],
    [39, 21, 6],
    [40, 20, 8],
    [41, 18, 12],
  ],
  ramas: [
    [28, 22, 3],
    [27, 22, 3],
    [26, 22, 3],
    [25, 23, 2],
    [24, 23, 2],
    [23, 23, 2],
    [28, 19, 3],
    [27, 18, 3],
    [26, 17, 2],
    [25, 16, 2],
    [24, 15, 2],
    [28, 25, 3],
    [27, 26, 3],
    [26, 28, 2],
    [25, 29, 2],
    [24, 30, 2],
  ],
  raices: [
    [42, 17, 3],
    [42, 28, 3],
  ],
  vetas: [
    [31, 23, 1],
    [32, 24, 1],
    [33, 22, 1],
    [34, 25, 1],
    [35, 22, 1],
    [36, 24, 1],
    [37, 23, 1],
    [38, 25, 1],
    [39, 22, 1],
    [40, 24, 1],
    [34, 22, 2],
    [36, 25, 2],
  ],
  suelo: [14, 43, 20, 2, 2],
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

// Los lóbulos del frente se mueven todos juntos (o los de un lado): un lóbulo solo, al correrse,
// abre muescas de 1 celda contra el fondo (lo comprueba piezasArbol.test.ts).
export const CUADROS_REPOSO: readonly CuadroReposo[] = [
  {
    atras: [QUIETO, QUIETO, QUIETO],
    frente: [
      [0, 1],
      [0, 1],
      [0, 1],
      [0, 1],
      [0, 1],
      [0, 1],
    ],
    salientes: [],
    luces: [
      [0, 1],
      [0, 1],
      [0, 1],
      [0, 1],
      [0, 1],
      [0, 1],
    ],
    sueltas: [
      [1, 0],
      [-1, 0],
    ],
  },
  {
    atras: [[1, 0], QUIETO, [-1, 0]],
    frente: [QUIETO, QUIETO, [1, 0], QUIETO, [1, 0], QUIETO],
    salientes: [],
    luces: [QUIETO, QUIETO, [1, 0], QUIETO, [1, 0], QUIETO],
    sueltas: [QUIETO, [0, 1]],
  },
  {
    atras: [QUIETO, QUIETO, QUIETO],
    frente: [
      [-1, 0],
      [-1, 0],
      [-1, 0],
      [-1, 0],
      [-1, 0],
      [-1, 0],
    ],
    salientes: [],
    luces: [
      [-1, 0],
      [-1, 0],
      [-1, 0],
      [-1, 0],
      [-1, 0],
      [-1, 0],
    ],
    sueltas: [
      [-1, 0],
      [0, 1],
    ],
  },
]
