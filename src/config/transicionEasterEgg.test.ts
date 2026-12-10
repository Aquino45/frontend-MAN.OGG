import { describe, expect, it } from 'vitest'
import {
  CROSSFADE_MS,
  FUNDIDO_REDUCIDO_MS,
  MUSICA_FADE_MS,
  MUSICA_FADE_PASOS,
} from './transicionEasterEgg'

describe('salida del easter egg (crossfade)', () => {
  it('el crossfade dura entre 600 y 800 ms', () => {
    expect(CROSSFADE_MS).toBeGreaterThanOrEqual(600)
    expect(CROSSFADE_MS).toBeLessThanOrEqual(800)
  })

  it('con «reducir movimiento» es un fundido de 200 ms', () => {
    expect(FUNDIDO_REDUCIDO_MS).toBe(200)
  })

  it('el fade de la música es corto y cabe dentro del crossfade', () => {
    expect(MUSICA_FADE_MS).toBeGreaterThan(0)
    expect(MUSICA_FADE_MS).toBeLessThanOrEqual(CROSSFADE_MS)
    expect(MUSICA_FADE_PASOS).toBeGreaterThanOrEqual(3)
  })
})
