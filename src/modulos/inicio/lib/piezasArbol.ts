// Arma, a partir del dibujo, las piezas que se pintan: cada pieza es un grupo de capas y cada capa
// es un solo trazo de un solo color (sin rectángulos sueltos). Es dato del dibujo: el cuerpo y la
// copa base se arman una sola vez al cargar el módulo y los cuadros del reposo, una sola vez la
// primera vez que se piden (el árbol ya se ve completo antes de que hagan falta).
// Los tonos que se derivan de la silueta (el contorno de la copa, el borde y la luz y sombra del
// tronco) se calculan aquí, así el dibujo a mano solo trae formas.
import {
  CUADROS_REPOSO,
  DIBUJO_ARBOL as dibujo,
  type Corrimiento,
  type CuadroReposo,
} from './dibujoArbol'
import {
  anilloInterior,
  bordeExterior,
  celdasDeLobulo,
  celdasDeTramos,
  interseccionDeCeldas,
  restarCeldas,
  sombraBajoLobulo,
  trazoDeCeldas,
  unirCeldas,
  type Celda,
  type Lobulo,
} from '@/compartido/rasterizarPixel'

export type ClavePieza =
  'suelo' | 'cuerpo' | 'ramas' | 'atras' | 'frente' | 'motas' | 'luces' | 'contorno' | 'sueltas'
// Cada clase pinta con un color de follaje o de corteza (ver arbol.estilos.css y follaje.tokens.css)
export type ClaseCapa =
  | 'suelo'
  | 'borde'
  | 'corteza'
  | 'corteza-luz'
  | 'corteza-sombra'
  | 'sombra'
  | 'medio'
  | 'hoja'
  | 'luz'
  | 'contorno'

export interface CapaArbol {
  clase: ClaseCapa
  entera: string
  // Se corre hacia el cursor junto con los demás lóbulos de arriba
  arriba: boolean
}

export interface PiezaArbol {
  clave: ClavePieza
  capas: readonly CapaArbol[]
}

const SIN_CORRIMIENTO: Corrimiento = [0, 0]

function capa(clase: ClaseCapa, celdas: readonly Celda[], arriba = false): CapaArbol[] {
  if (celdas.length === 0) return []
  return [{ clase, entera: trazoDeCeldas(celdas), arriba }]
}

function movido([x, y, ancho, alto, esquina]: Lobulo, [dx, dy]: Corrimiento): Lobulo {
  return [x + dx, y + dy, ancho, alto, esquina]
}

const en = <T>(lista: readonly T[] | undefined, indice: number, respaldo: T): T =>
  lista?.[indice] ?? respaldo

const claveDe = ([x, y]: Celda) => `${x},${y}`

// Las piezas de la copa, con los corrimientos de un cuadro (sin ellos, el cuadro base)
export function construirCopa(cuadro?: CuadroReposo): PiezaArbol[] {
  const lobulosAtras = dibujo.atras.map((lobulo, i) =>
    movido(lobulo, en(cuadro?.atras, i, SIN_CORRIMIENTO)),
  )
  const lobulosFrente = dibujo.frente.map((lobulo, i) =>
    movido(lobulo, en(cuadro?.frente, i, SIN_CORRIMIENTO)),
  )
  const lobulosSalientes = dibujo.salientes.map((lobulo, i) =>
    movido(lobulo, en(cuadro?.salientes, i, SIN_CORRIMIENTO)),
  )
  const celdasDe = (lobulos: readonly Lobulo[]) =>
    unirCeldas(...lobulos.map((l) => celdasDeLobulo(l)))
  const copa = unirCeldas(
    celdasDe(lobulosAtras),
    celdasDe(lobulosFrente),
    celdasDe(lobulosSalientes),
  )

  const esArriba = (indice: number) => dibujo.frenteArriba.includes(indice)
  const delFrente = (arriba: boolean) => lobulosFrente.filter((_, i) => esArriba(i) === arriba)
  const celdasArriba = celdasDe(delFrente(true))
  const sombras = (arriba: boolean) =>
    unirCeldas(
      ...dibujo.sombrasBajo
        .filter((i) => esArriba(i) === arriba)
        .map((i) => sombraBajoLobulo(lobulosFrente[i], copa)),
    )

  // Las motas siguen a su lóbulo y no salen de él
  const motas = (arriba: boolean) =>
    unirCeldas(
      ...dibujo.motas.map((tramos, i) =>
        esArriba(i) === arriba
          ? interseccionDeCeldas(
              celdasDeTramos(tramos, ...en(cuadro?.frente, i, SIN_CORRIMIENTO)),
              celdasDeLobulo(lobulosFrente[i]),
            )
          : [],
      ),
    )
  const luces = (arriba: boolean) =>
    unirCeldas(
      ...dibujo.luces.map((tramos, i) =>
        arriba === dibujo.lucesArriba.includes(i)
          ? interseccionDeCeldas(
              celdasDeTramos(tramos, ...en(cuadro?.luces, i, SIN_CORRIMIENTO)),
              copa,
            )
          : [],
      ),
    )

  // El contorno de 1 celda es lo único que toca el fondo: sale de la silueta de toda la copa
  const anillo = anilloInterior(copa)
  const clavesArriba = new Set(celdasArriba.map(claveDe))
  const anilloArriba = anillo.filter((celda) => clavesArriba.has(claveDe(celda)))
  const anilloBase = restarCeldas(anillo, anilloArriba)

  return [
    { clave: 'atras', capas: capa('sombra', celdasDe(lobulosAtras)) },
    {
      clave: 'frente',
      capas: [
        ...capa('medio', unirCeldas(celdasDe(delFrente(false)), celdasDe(lobulosSalientes))),
        ...capa('medio', celdasArriba, true),
        ...capa('sombra', sombras(false)),
        ...capa('sombra', sombras(true), true),
      ],
    },
    { clave: 'motas', capas: [...capa('hoja', motas(false)), ...capa('hoja', motas(true), true)] },
    { clave: 'luces', capas: [...capa('luz', luces(false)), ...capa('luz', luces(true), true)] },
    {
      clave: 'contorno',
      capas: [...capa('contorno', anilloBase), ...capa('contorno', anilloArriba, true)],
    },
    {
      clave: 'sueltas',
      capas: capa(
        'contorno',
        unirCeldas(
          ...dibujo.sueltas.map((tramos, i) =>
            celdasDeTramos(tramos, ...en(cuadro?.sueltas, i, SIN_CORRIMIENTO)),
          ),
        ),
      ),
    },
  ]
}

// Las capas de un cuerpo de corteza (tronco, raíces o ramas): borde de 1 celda, corteza, luz del lado
// izquierdo, sombra del derecho y de abajo, y el veteado
function capasDeCorteza(cuerpo: readonly Celda[], borde: readonly Celda[]): CapaArbol[] {
  const dentro = new Set(cuerpo.map(claveDe))
  const hay = (x: number, y: number) => dentro.has(`${x},${y}`)
  const luz = cuerpo.filter(([x, y]) => !hay(x - 1, y))
  const clavesLuz = new Set(luz.map(claveDe))
  const sombra = unirCeldas(
    cuerpo.filter(([x, y]) => !clavesLuz.has(`${x},${y}`) && (!hay(x + 1, y) || !hay(x, y + 1))),
    interseccionDeCeldas(celdasDeTramos(dibujo.vetas), cuerpo).filter(
      (celda) => !clavesLuz.has(claveDe(celda)),
    ),
  )
  const clavesSombra = new Set(sombra.map(claveDe))
  const corteza = cuerpo.filter(
    (celda) => !clavesLuz.has(claveDe(celda)) && !clavesSombra.has(claveDe(celda)),
  )
  return [
    ...capa('borde', borde),
    ...capa('corteza', corteza),
    ...capa('corteza-luz', luz),
    ...capa('corteza-sombra', sombra),
  ]
}

// El suelo y el cuerpo (tronco y raíces), que van detrás de la copa
function construirCuerpo(): PiezaArbol[] {
  const cuerpo = unirCeldas(celdasDeTramos(dibujo.raices), celdasDeTramos(dibujo.tronco))
  return [
    { clave: 'suelo', capas: capa('suelo', celdasDeLobulo(dibujo.suelo)) },
    { clave: 'cuerpo', capas: capasDeCorteza(cuerpo, bordeExterior(cuerpo)) },
  ]
}

// Las ramas van por encima de la copa: se ven entrar en ella. Su borde no pisa el tronco.
function construirRamas(): PiezaArbol[] {
  const ramas = celdasDeTramos(dibujo.ramas)
  const tronco = unirCeldas(celdasDeTramos(dibujo.raices), celdasDeTramos(dibujo.tronco))
  const borde = restarCeldas(bordeExterior(ramas), tronco)
  return [{ clave: 'ramas', capas: capasDeCorteza(ramas, borde) }]
}

export const PIEZAS_CUERPO = construirCuerpo()
export const PIEZAS_RAMAS = construirRamas()
export const COPA_BASE = construirCopa()

// Los cuadros del reposo no hacen falta para el primer dibujo: se arman al pedirlos y quedan guardados
let copasDelReposo: PiezaArbol[][] | null = null
export function copasReposo(): readonly (readonly PiezaArbol[])[] {
  copasDelReposo ??= CUADROS_REPOSO.map((cuadro) => construirCopa(cuadro))
  return copasDelReposo
}

export interface OrigenHoja {
  x: number
  y: number
  clase: 'medio' | 'contorno'
}

// Celdas del borde de abajo de la copa de donde se sueltan las hojas, con el color de su lóbulo
// (las hojas caen sobre el fondo: solo llevan tonos con contraste suficiente)
function origenesDeHojas(): OrigenHoja[] {
  const celdasDe = (lobulos: readonly Lobulo[]) =>
    unirCeldas(...lobulos.map((l) => celdasDeLobulo(l)))
  const delFrente = unirCeldas(celdasDe(dibujo.frente), celdasDe(dibujo.salientes))
  const copa = unirCeldas(celdasDe(dibujo.atras), delFrente)
  const enCopa = new Set(copa.map(([x, y]) => `${x},${y}`))
  const enFrente = new Set(delFrente.map(([x, y]) => `${x},${y}`))
  return copa
    .filter(([x, y]) => !enCopa.has(`${x},${y + 1}`) && x % 3 === 0)
    .map(([x, y]) => ({ x, y, clase: enFrente.has(`${x},${y}`) ? 'medio' : 'contorno' }))
}

export const ORIGENES_HOJA = origenesDeHojas()
