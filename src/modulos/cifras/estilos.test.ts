import { describe, expect, it } from 'vitest'
import base from './estilos.css?raw'
import graficos from './graficos.estilos.css?raw'

const css = `${base}\n${graficos}`.replace(/\/\*[\s\S]*?\*\//g, '')

describe('estilos de Cifras', () => {
  it('las transiciones solo mueven transform y opacity', () => {
    const declaraciones = [...css.matchAll(/(?<![\w-])transition:\s*([^;]+);/g)]
    expect(declaraciones.length).toBeGreaterThan(0)
    for (const [, valor] of declaraciones) {
      for (const parte of valor.split(/,(?![^(]*\))/)) {
        expect(parte.trim()).toMatch(/^(transform|opacity)\s/)
      }
    }
  })

  it('con «reducir movimiento» todo se ve sin esperar a la entrada', () => {
    const reducido = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'))
    expect(reducido).toMatch(/\.cifras-entra[^{]*\{[^}]*opacity:\s*1/)
    expect(reducido).toMatch(/transform:\s*none/)
  })

  it('los muertos se distinguen por una trama, no solo por el color', () => {
    expect(css).toMatch(/\.cifras-grafico__tramo--muertos[^{]*\{[^}]*repeating-linear-gradient/)
  })

  it('los en revisión se distinguen por una trama de puntos, no solo por el color', () => {
    expect(css).toMatch(/\.cifras-grafico__tramo--revision[^{]*\{[^}]*radial-gradient/)
  })

  it('ningún archivo pasa de unas 300 líneas', () => {
    expect(base.split('\n').length).toBeLessThanOrEqual(300)
    expect(graficos.split('\n').length).toBeLessThanOrEqual(300)
  })

  it('abrir una tabla no estira a la tarjeta de al lado', () => {
    expect(css).toMatch(/\.cifras__bloques\s*\{[^}]*align-items:\s*start/)
  })

  it('la fila fuera del ranking va separada y atenuada, sin atenuar el texto bajo AA', () => {
    expect(css).toMatch(/\.cifras-grafico__fila--aparte\s*\{[^}]*border-block-start:[^;]*dashed/)
    expect(css).toMatch(
      /\.cifras-grafico__fila--aparte\s*\{[^}]*color:\s*var\(--color-texto-tenue\)/,
    )
    expect(css).toMatch(
      /\.cifras-grafico__fila--aparte[^{]*\.cifras-grafico__barra[^{]*\{[^}]*opacity/,
    )
  })
})
