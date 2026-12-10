import { describe, expect, it } from 'vitest'
import {
  FUNDIDO_REDUCIDO_MS,
  MUSICA_FADE_MS,
  MUSICA_FADE_PASOS,
  ROTURA_DURACION_MS,
  ROTURA_FRAGMENTOS,
  ROTURA_GIRO_MAX_GRADOS,
  ROTURA_GRIETAS_MS,
  ROTURA_RETARDO_MAX_MS,
  ROTURA_TOTAL_MS,
} from './transicionEasterEgg'

describe('transición de salida del easter egg (ventana que se rompe)', () => {
  it('son entre 10 y 16 fragmentos, en número par (anillo interior y exterior de la misma cantidad)', () => {
    expect(ROTURA_FRAGMENTOS).toBeGreaterThanOrEqual(10)
    expect(ROTURA_FRAGMENTOS).toBeLessThanOrEqual(16)
    expect(ROTURA_FRAGMENTOS % 2).toBe(0)
  })

  it('cada fragmento tarda entre 600 y 800 ms, con retardos escalonados de 0 a ~150 ms', () => {
    expect(ROTURA_DURACION_MS).toBeGreaterThanOrEqual(600)
    expect(ROTURA_DURACION_MS).toBeLessThanOrEqual(800)
    expect(ROTURA_RETARDO_MAX_MS).toBeGreaterThan(0)
    expect(ROTURA_RETARDO_MAX_MS).toBeLessThanOrEqual(150)
    expect(ROTURA_GRIETAS_MS).toBeGreaterThan(0)
    expect(ROTURA_GIRO_MAX_GRADOS).toBeLessThanOrEqual(10)
  })

  it('el total es grietas + retardo máximo + duración', () => {
    expect(ROTURA_TOTAL_MS).toBe(ROTURA_GRIETAS_MS + ROTURA_RETARDO_MAX_MS + ROTURA_DURACION_MS)
  })

  it('con «reducir movimiento» es un fundido de 200 ms', () => {
    expect(FUNDIDO_REDUCIDO_MS).toBe(200)
  })

  it('el fade de la música es corto y cabe dentro de la transición', () => {
    expect(MUSICA_FADE_MS).toBeGreaterThan(0)
    expect(MUSICA_FADE_MS).toBeLessThanOrEqual(ROTURA_TOTAL_MS)
    expect(MUSICA_FADE_PASOS).toBeGreaterThanOrEqual(3)
  })
})
