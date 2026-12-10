import { describe, expect, it } from 'vitest'
import escalaCss from './escala.tokens.css?raw'

describe('tokens del banner de la portada', () => {
  it('no quedan los tokens que solo usaba la insignia de especies (borde y tamaño del número)', () => {
    expect(escalaCss).not.toMatch(/--banner-borde\s*:/)
    expect(escalaCss).not.toMatch(/--texto-contador\s*:/)
  })

  it('siguen los tokens del banner que usa el resto de la portada', () => {
    for (const token of [
      '--banner-base',
      '--banner-texto',
      '--banner-acento',
      '--banner-alto-minimo',
    ]) {
      expect(escalaCss).toContain(`${token}:`)
    }
  })
})
