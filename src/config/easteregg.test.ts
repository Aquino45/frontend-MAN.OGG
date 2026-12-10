import { describe, expect, it } from 'vitest'
import { EASTER_EGG, PROBABILIDAD_EASTER_EGG } from './easteregg'

describe('config del easter egg', () => {
  it('la probabilidad es de 0,777 %', () => {
    expect(PROBABILIDAD_EASTER_EGG).toBe(0.00777)
  })

  it('el volumen es razonable (entre 0 y 0,5)', () => {
    expect(EASTER_EGG.volumen).toBeGreaterThan(0)
    expect(EASTER_EGG.volumen).toBeLessThanOrEqual(0.5)
  })
})
