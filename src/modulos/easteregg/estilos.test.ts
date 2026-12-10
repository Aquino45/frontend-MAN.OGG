import { describe, expect, it } from 'vitest'
import { contraste, tokensDeTema } from '@/test/contraste'
import colores from '@/styles/tokens.css?raw'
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

  it('el versículo es legible sobre el fondo oscuro: color de token con contraste AA en los dos temas', () => {
    expect(css).toMatch(/\.easteregg__versiculo\s*\{[^}]*color:\s*var\(--texto-lectura\)/)
    for (const tema of ['oscuro', 'claro'] as const) {
      expect(
        contraste(tokensDeTema(colores, tema), '--texto-lectura', '--tronco-noche'),
      ).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('el versículo va centrado, con tamaño cómodo y sin desbordar', () => {
    const regla = css.slice(
      css.indexOf('.easteregg__versiculo {'),
      css.indexOf('}', css.indexOf('.easteregg__versiculo {')),
    )
    expect(regla).toMatch(/text-align:\s*center/)
    expect(regla).toMatch(/font-size:\s*var\(--texto-cuerpo\)/)
    expect(regla).toMatch(/line-height:\s*var\(--interlinea-cuerpo\)/)
    expect(regla).toMatch(/max-inline-size:/)
    expect(regla).toMatch(/overflow-wrap:\s*(anywhere|break-word)/)
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}|rgba?\(/)
  })
})
