import { describe, expect, it } from 'vitest'
import { textoEnRevision, textoMuertos, textoVivos } from './textosConteos'

describe('textos de los conteos', () => {
  it('vivos, con cuántos no tienen ubicación', () => {
    expect(textoVivos(57, 56)).toBe('57 vivos (de ellos 56 sin ubicar)')
    expect(textoVivos(1, 1)).toBe('1 vivo (de ellos 1 sin ubicar)')
    expect(textoVivos(9, 0)).toBe('9 vivos (de ellos 0 sin ubicar)')
  })

  it('muertos', () => {
    expect(textoMuertos(45)).toBe('45 muertos')
    expect(textoMuertos(1)).toBe('1 muerto')
    expect(textoMuertos(0)).toBe('0 muertos')
  })

  it('en revisión no cambia en plural', () => {
    expect(textoEnRevision(1)).toBe('1 en revisión')
    expect(textoEnRevision(3)).toBe('3 en revisión')
  })

  it('los miles llevan separador de la región', () => {
    expect(textoMuertos(1234)).toMatch(/^1\D234 muertos$/)
  })
})
