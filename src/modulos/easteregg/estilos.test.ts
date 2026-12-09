import { describe, expect, it } from 'vitest'
import css from './estilos.css?raw'

describe('estilos del easter egg', () => {
  it('el árbol se ve con píxeles nítidos y con su alto máximo de la variable', () => {
    expect(css).toMatch(/image-rendering:\s*pixelated/)
    expect(css).toMatch(/height:\s*var\(--easteregg-alto-max\)/)
    expect(css).not.toMatch(/\bheight:\s*100%/)
  })

  it('la capa va sobre el fondo oscuro del tema, centrada', () => {
    expect(css).toMatch(/background:\s*var\(--tronco-noche\)/)
    expect(css).toMatch(/place-items:\s*center/)
  })
})
