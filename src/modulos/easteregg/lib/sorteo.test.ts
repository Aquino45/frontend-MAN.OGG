import { describe, expect, it } from 'vitest'
import { PROBABILIDAD_EASTER_EGG } from '@/config/easteregg'
import { debeAparecer } from './sorteo'

describe('debeAparecer', () => {
  it('sale cuando el azar queda por debajo de la probabilidad', () => {
    expect(debeAparecer(() => 0, PROBABILIDAD_EASTER_EGG)).toBe(true)
    expect(debeAparecer(() => 0.0004999, PROBABILIDAD_EASTER_EGG)).toBe(true)
  })

  it('no sale en el límite ni por encima', () => {
    expect(debeAparecer(() => PROBABILIDAD_EASTER_EGG, PROBABILIDAD_EASTER_EGG)).toBe(false)
    expect(debeAparecer(() => 0.9999, PROBABILIDAD_EASTER_EGG)).toBe(false)
  })

  it('con probabilidad 0 nunca sale y con 1 siempre', () => {
    expect(debeAparecer(() => 0, 0)).toBe(false)
    expect(debeAparecer(() => 0.9999, 1)).toBe(true)
  })
})
