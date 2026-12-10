import { describe, expect, it } from 'vitest'
import { TEXTOS_BLOQUES_CIFRAS } from './tablero'
import { TEXTOS_CARTILLA, TEXTOS_CIFRAS } from './constantes'

describe('textos del CO₂', () => {
  it('ninguno dice «simulado»: la interfaz no distingue el CO₂ simulado del real', () => {
    for (const textos of [TEXTOS_CARTILLA, TEXTOS_CIFRAS, TEXTOS_BLOQUES_CIFRAS]) {
      expect(JSON.stringify(textos)).not.toMatch(/simulad/i)
    }
  })
})
