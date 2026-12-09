import { describe, expect, it } from 'vitest'
import { arbolMasCercano } from './arbolCercano'

const CANDIDATOS = [
  { codigo: 'A', x: 0, y: 0 },
  { codigo: 'B', x: 20, y: 0 },
]

describe('arbolMasCercano', () => {
  it('devuelve el árbol más cercano al puntero si está dentro de la distancia', () => {
    expect(arbolMasCercano({ x: 4, y: 3 }, CANDIDATOS, 10)).toBe('A')
    expect(arbolMasCercano({ x: 14, y: 0 }, CANDIDATOS, 10)).toBe('B')
  })

  it('la distancia máxima cuenta justa', () => {
    expect(arbolMasCercano({ x: 0, y: 10 }, CANDIDATOS, 10)).toBe('A')
    expect(arbolMasCercano({ x: 0, y: 10.5 }, CANDIDATOS, 10)).toBeNull()
  })

  it('sin árboles, o lejos de todos, no hay ninguno', () => {
    expect(arbolMasCercano({ x: 0, y: 0 }, [], 10)).toBeNull()
    expect(arbolMasCercano({ x: 100, y: 100 }, CANDIDATOS, 10)).toBeNull()
  })
})
