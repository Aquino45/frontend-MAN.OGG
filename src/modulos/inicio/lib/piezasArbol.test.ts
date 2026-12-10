import { describe, expect, it } from 'vitest'
import { CUADROS_REPOSO, DIBUJO_ARBOL, LADO_REJILLA_ARBOL } from './dibujoArbol'
import {
  COPA_BASE,
  copasReposo,
  ORIGENES_HOJA,
  PIEZAS_CUERPO,
  PIEZAS_RAMAS,
  type PiezaArbol,
} from './piezasArbol'

// Cada tramo del trazo es «M x y h ancho v1 h -ancho z»
function celdasDeTrazo(trazo: string): Set<string> {
  const celdas = new Set<string>()
  for (const [, x, y, ancho] of trazo.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)) {
    for (let columna = 0; columna < Number(ancho); columna++) {
      celdas.add(`${Number(x) + columna},${y}`)
    }
  }
  return celdas
}

function celdasDe(piezas: readonly PiezaArbol[]): Set<string> {
  return new Set(
    piezas.flatMap((pieza) => pieza.capas.flatMap((capa) => [...celdasDeTrazo(capa.entera)])),
  )
}

// Celdas vacías rodeadas por la copa en 3 o 4 de sus lados: pixeles «rotos» o muescas de 1 celda
function pixelesRotos(copa: Set<string>): string[] {
  const rotos: string[] = []
  for (let y = 0; y < LADO_REJILLA_ARBOL; y++) {
    for (let x = 0; x < LADO_REJILLA_ARBOL; x++) {
      if (copa.has(`${x},${y}`)) continue
      const vecinas = [`${x + 1},${y}`, `${x - 1},${y}`, `${x},${y + 1}`, `${x},${y - 1}`]
      if (vecinas.filter((vecina) => copa.has(vecina)).length >= 3) rotos.push(`${x},${y}`)
    }
  }
  return rotos
}

describe('piezas del árbol', () => {
  it('las piezas salen del cuerpo a la copa', () => {
    const claves = [...PIEZAS_CUERPO, ...COPA_BASE].map((pieza) => pieza.clave)
    expect(claves).toEqual([
      'suelo',
      'cuerpo',
      'atras',
      'frente',
      'motas',
      'luces',
      'contorno',
      'sueltas',
    ])
  })

  it('los cuadros del reposo se arman una sola vez', () => {
    expect(copasReposo()).toBe(copasReposo())
    expect(copasReposo()).toHaveLength(CUADROS_REPOSO.length)
  })

  it('cada capa es un solo trazo con celdas dentro de la rejilla', () => {
    for (const pieza of [...PIEZAS_CUERPO, ...COPA_BASE, ...copasReposo().flat()]) {
      for (const capa of pieza.capas) {
        expect(capa.entera.length).toBeGreaterThan(0)
        for (const celda of celdasDeTrazo(capa.entera)) {
          const [x, y] = celda.split(',').map(Number)
          expect(x).toBeGreaterThanOrEqual(0)
          expect(y).toBeGreaterThanOrEqual(0)
          expect(x).toBeLessThan(LADO_REJILLA_ARBOL)
          expect(y).toBeLessThan(LADO_REJILLA_ARBOL)
        }
      }
    }
  })

  it('el dibujo base no tiene pixeles rotos ni muescas de 1 celda', () => {
    expect(pixelesRotos(celdasDe(COPA_BASE))).toEqual([])
  })

  it.each(CUADROS_REPOSO.map((_, indice) => indice))(
    'el cuadro %i del reposo no deja pixeles rotos ni muescas de 1 celda',
    (indice) => {
      expect(pixelesRotos(celdasDe(copasReposo()[indice]))).toEqual([])
    },
  )

  it('el reposo tiene entre 3 y 4 cuadros contando el base', () => {
    expect(copasReposo().length + 1).toBeGreaterThanOrEqual(3)
    expect(copasReposo().length + 1).toBeLessThanOrEqual(4)
  })

  it('los corrimientos de cada cuadro son de una celda y siguen las listas del dibujo', () => {
    for (const cuadro of CUADROS_REPOSO) {
      expect(cuadro.atras).toHaveLength(DIBUJO_ARBOL.atras.length)
      expect(cuadro.frente).toHaveLength(DIBUJO_ARBOL.frente.length)
      expect(cuadro.salientes).toHaveLength(DIBUJO_ARBOL.salientes.length)
      expect(cuadro.luces).toHaveLength(DIBUJO_ARBOL.luces.length)
      expect(cuadro.sueltas).toHaveLength(DIBUJO_ARBOL.sueltas.length)
      for (const [dx, dy] of [
        ...cuadro.atras,
        ...cuadro.frente,
        ...cuadro.salientes,
        ...cuadro.luces,
        ...cuadro.sueltas,
      ]) {
        expect(Math.abs(dx)).toBeLessThanOrEqual(1)
        expect(Math.abs(dy)).toBeLessThanOrEqual(1)
      }
    }
  })

  it('quedan pocas hojas sueltas y cada una es una diagonal de 4 celdas', () => {
    expect(DIBUJO_ARBOL.sueltas.length).toBeLessThanOrEqual(3)
    for (const [arriba, abajo] of DIBUJO_ARBOL.sueltas) {
      expect(arriba[2]).toBe(2)
      expect(abajo[2]).toBe(2)
      expect(abajo[1] + 1).toBe(arriba[1])
    }
  })

  it('la copa es redonda y abultada: casi tan alta como ancha, no plana', () => {
    const celdas = [...celdasDe(COPA_BASE.filter((pieza) => pieza.clave !== 'sueltas'))].map(
      (celda) => celda.split(',').map(Number),
    )
    const xs = celdas.map(([x]) => x)
    const ys = celdas.map(([, y]) => y)
    const ancho = Math.max(...xs) - Math.min(...xs) + 1
    const alto = Math.max(...ys) - Math.min(...ys) + 1
    expect(alto / ancho).toBeGreaterThanOrEqual(0.85)
    expect(alto / ancho).toBeLessThanOrEqual(1.2)
  })

  it('el tronco es alto, recto y más grueso arriba, con raíces cortas y discretas', () => {
    const filas = DIBUJO_ARBOL.tronco
    expect(filas.length).toBeGreaterThanOrEqual(12)
    const [, , anchoArriba] = filas[0]
    const [, , anchoMedio] = filas[Math.floor(filas.length / 2)]
    expect(anchoArriba).toBeGreaterThan(anchoMedio)
    // Recto: el eje del tronco no se corre más de 1 celda entre las filas del medio
    const ejes = filas.slice(2, -2).map(([, x, ancho]) => x + ancho / 2)
    expect(Math.max(...ejes) - Math.min(...ejes)).toBeLessThanOrEqual(1)
    // Raíces: pocas, de una o dos filas
    expect(DIBUJO_ARBOL.raices.length).toBeLessThanOrEqual(4)
    expect(Math.max(...DIBUJO_ARBOL.raices.map(([, , ancho]) => ancho))).toBeLessThanOrEqual(4)
  })

  it('hay 3 ramas que entran en la copa, dibujadas por encima de ella', () => {
    const copa = celdasDe(COPA_BASE.filter((pieza) => pieza.clave !== 'sueltas'))
    const ramas = celdasDe(PIEZAS_RAMAS)
    // Cada rama (izquierda, centro y derecha) tiene celdas dentro de la copa
    const dentro = [...ramas]
      .filter((celda) => copa.has(celda))
      .map((celda) => Number(celda.split(',')[0]))
    expect(dentro.some((x) => x < 21)).toBe(true)
    expect(dentro.some((x) => x >= 21 && x <= 25)).toBe(true)
    expect(dentro.some((x) => x > 25)).toBe(true)
    expect(PIEZAS_RAMAS[0].clave).toBe('ramas')
  })

  it('la sombra del suelo es chica: no más de 20 celdas de ancho y 2 de alto', () => {
    const [, , ancho, alto] = DIBUJO_ARBOL.suelo
    expect(ancho).toBeLessThanOrEqual(20)
    expect(alto).toBeLessThanOrEqual(2)
  })

  it('la rejilla del árbol es de 48 x 48', () => {
    expect(LADO_REJILLA_ARBOL).toBe(48)
  })

  it('la copa lleva 4 tonos de verde (sombra, medio, hoja y luz) más el contorno', () => {
    const clases = new Set(COPA_BASE.flatMap((pieza) => pieza.capas.map((capa) => capa.clase)))
    for (const clase of ['sombra', 'medio', 'hoja', 'luz', 'contorno']) {
      expect(clases.has(clase as never)).toBe(true)
    }
  })

  it('el contorno es el anillo de la silueta: toda celda de la copa con un vecino vacío', () => {
    const copa = celdasDe(COPA_BASE.filter((pieza) => pieza.clave !== 'sueltas'))
    const contorno = celdasDe(COPA_BASE.filter((pieza) => pieza.clave === 'contorno'))
    for (const celda of copa) {
      const [x, y] = celda.split(',').map(Number)
      const tocaFondo = [`${x + 1},${y}`, `${x - 1},${y}`, `${x},${y + 1}`, `${x},${y - 1}`].some(
        (vecina) => !copa.has(vecina),
      )
      expect(contorno.has(celda) || !tocaFondo).toBe(true)
    }
  })

  it('el tronco lleva borde, luz, corteza y sombra, y el suelo va debajo de todo', () => {
    const cuerpo = PIEZAS_CUERPO.find((pieza) => pieza.clave === 'cuerpo')
    expect(cuerpo?.capas.map((capa) => capa.clase)).toEqual([
      'borde',
      'corteza',
      'corteza-luz',
      'corteza-sombra',
    ])
    expect(PIEZAS_CUERPO[0].clave).toBe('suelo')
  })

  it('el número de trazos del árbol no pasa de 20 (rendimiento)', () => {
    const trazos = [...PIEZAS_CUERPO, ...COPA_BASE].flatMap((pieza) => pieza.capas)
    expect(trazos.length).toBeLessThanOrEqual(20)
  })

  it('las hojas salen del borde de abajo de la copa', () => {
    expect(ORIGENES_HOJA.length).toBeGreaterThanOrEqual(6)
    for (const origen of ORIGENES_HOJA) expect(['medio', 'contorno']).toContain(origen.clase)
  })
})
