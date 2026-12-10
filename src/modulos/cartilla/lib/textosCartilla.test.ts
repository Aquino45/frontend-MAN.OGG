import { describe, expect, it } from 'vitest'
import { textoMedidos, textoSinCo2 } from './textosCartilla'

describe('textosCartilla', () => {
  it('cuántos árboles se midieron', () => {
    expect(textoMedidos(1)).toBe('Medido en 1 árbol')
    expect(textoMedidos(2)).toBe('Medido en 2 árboles')
  })

  it('cuántos árboles no tienen CO₂', () => {
    expect(textoSinCo2(1)).toBe('1 árbol sin dato de CO₂ no se suma')
    expect(textoSinCo2(4)).toBe('4 árboles sin dato de CO₂ no se suman')
  })
})
