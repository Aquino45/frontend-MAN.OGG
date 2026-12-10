import { describe, expect, it } from 'vitest'
import { EASTER_EGG_DURACION_MS } from './easteregg'
import { FORMAS_HOJA, HOJAS_EASTER_EGG, TONOS_HOJA } from './hojasEasterEgg'

describe('hojas que caen en el easter egg', () => {
  it('son entre 8 y 14, con 2 o 3 formas y tonos de la lista', () => {
    expect(HOJAS_EASTER_EGG.length).toBeGreaterThanOrEqual(8)
    expect(HOJAS_EASTER_EGG.length).toBeLessThanOrEqual(14)
    expect(FORMAS_HOJA.length).toBeGreaterThanOrEqual(2)
    expect(FORMAS_HOJA.length).toBeLessThanOrEqual(3)
    for (const hoja of HOJAS_EASTER_EGG) {
      expect(hoja.forma).toBeGreaterThanOrEqual(0)
      expect(hoja.forma).toBeLessThan(FORMAS_HOJA.length)
      expect(TONOS_HOJA).toContain(hoja.tono)
    }
    expect(new Set(HOJAS_EASTER_EGG.map((hoja) => hoja.forma)).size).toBe(FORMAS_HOJA.length)
    expect(new Set(HOJAS_EASTER_EGG.map((hoja) => hoja.tono)).size).toBeGreaterThanOrEqual(3)
  })

  it('cada forma es un trazo SVG simple', () => {
    for (const forma of FORMAS_HOJA) expect(forma).toMatch(/^M[\d\s.,a-zA-Z-]+z$/)
  })

  it('terminan junto con el easter egg: retardo + duración nunca pasa de su duración', () => {
    for (const hoja of HOJAS_EASTER_EGG) {
      expect((hoja.retardoS + hoja.duracionS) * 1000).toBeLessThanOrEqual(EASTER_EGG_DURACION_MS)
    }
    // Y empiezan al aparecer: al menos una sin retardo
    expect(Math.min(...HOJAS_EASTER_EGG.map((hoja) => hoja.retardoS))).toBe(0)
  })

  it('tienen tiempos, retardos y posiciones distintos, dentro de la pantalla', () => {
    expect(new Set(HOJAS_EASTER_EGG.map((hoja) => hoja.duracionS)).size).toBeGreaterThanOrEqual(5)
    expect(new Set(HOJAS_EASTER_EGG.map((hoja) => hoja.retardoS)).size).toBeGreaterThanOrEqual(5)
    expect(new Set(HOJAS_EASTER_EGG.map((hoja) => hoja.izquierdaPct)).size).toBe(
      HOJAS_EASTER_EGG.length,
    )
    for (const hoja of HOJAS_EASTER_EGG) {
      expect(hoja.izquierdaPct).toBeGreaterThanOrEqual(0)
      expect(hoja.izquierdaPct).toBeLessThanOrEqual(100)
    }
  })
})
