// El servidor de desarrollo no debe leer un archivo a medio escribir (dejaba la página en blanco)
import { describe, expect, it } from 'vitest'
import configuracion from '../vite.config.ts?raw'

describe('vigilante de archivos de Vite', () => {
  it('espera a que la escritura termine antes de releer un archivo', () => {
    expect(configuracion).toMatch(/watch:\s*\{\s*awaitWriteFinish:\s*ESPERA_DE_ESCRITURA/)
    expect(configuracion).toMatch(/stabilityThreshold:\s*\d{2,}/)
  })
})
