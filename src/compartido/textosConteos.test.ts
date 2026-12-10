import { describe, expect, it } from 'vitest'
import { textoArboles, textoEjemplaresConMuertos, textoEnRevision } from './textosConteos'

describe('textoArboles: «N árboles (N muertos)»', () => {
  it('el paréntesis son los muertos', () => {
    expect(textoArboles(102, 45)).toBe('102 árboles (45 muertos)')
  })

  it('sin muertos, solo «N árboles», sin paréntesis', () => {
    expect(textoArboles(57, 0)).toBe('57 árboles')
    expect(textoArboles(0, 0)).toBe('0 árboles')
  })

  it('singular y plural correctos, cada uno con su texto', () => {
    expect(textoArboles(1, 0)).toBe('1 árbol')
    expect(textoArboles(1, 1)).toBe('1 árbol (1 muerto)')
    expect(textoArboles(2, 1)).toBe('2 árboles (1 muerto)')
    expect(textoArboles(2, 2)).toBe('2 árboles (2 muertos)')
  })

  it('nunca menciona «sin ubicar»', () => {
    expect(textoArboles(57, 45)).not.toMatch(/ubicar/i)
  })

  it('los miles llevan separador de la región', () => {
    expect(textoArboles(1234, 1234)).toMatch(/^1\D234 árboles \(1\D234 muertos\)$/)
  })
})

describe('textoEjemplaresConMuertos: «N ejemplares (N muertos)»', () => {
  it('con muertos, el paréntesis son los muertos', () => {
    expect(textoEjemplaresConMuertos(57, 45)).toBe('57 ejemplares (45 muertos)')
    expect(textoEjemplaresConMuertos(0, 134)).toBe('0 ejemplares (134 muertos)')
  })

  it('sin muertos, solo «N ejemplares»', () => {
    expect(textoEjemplaresConMuertos(3, 0)).toBe('3 ejemplares')
  })

  it('singular y plural correctos', () => {
    expect(textoEjemplaresConMuertos(1, 0)).toBe('1 ejemplar')
    expect(textoEjemplaresConMuertos(1, 1)).toBe('1 ejemplar (1 muerto)')
    expect(textoEjemplaresConMuertos(5, 1)).toBe('5 ejemplares (1 muerto)')
  })
})

describe('textoEnRevision', () => {
  it('no cambia en plural', () => {
    expect(textoEnRevision(1)).toBe('1 en revisión')
    expect(textoEnRevision(3)).toBe('3 en revisión')
  })
})
