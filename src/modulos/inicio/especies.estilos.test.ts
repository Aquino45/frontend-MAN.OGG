import { describe, expect, it } from 'vitest'
import estilosBase from './estilos.css?raw'
import estilosCss from './especies.estilos.css?raw'
import movimientoCss from '@/styles/movimiento.tokens.css?raw'

// Cuerpo de la primera regla cuyo selector es exactamente `selector`
function reglaDe(selector: string): string {
  const inicio = estilosCss.indexOf(`${selector} {`)
  if (inicio === -1) return ''
  return estilosCss.slice(estilosCss.indexOf('{', inicio), estilosCss.indexOf('}', inicio))
}

describe('estilos del bloque de especies por zona', () => {
  it('el archivo principal de Inicio lo importa', () => {
    expect(estilosBase).toContain("@import './especies.estilos.css'")
  })

  it('las tarjetas son planas: superficie de tarjeta, radio 16 y sin sombra', () => {
    const tarjeta = reglaDe('.zona-tarjeta')
    expect(tarjeta).toMatch(/background:\s*var\(--color-tarjeta\)/)
    expect(tarjeta).toMatch(/border-radius:\s*var\(--radio-tarjeta\)/)
    expect(tarjeta).not.toMatch(/box-shadow/)
  })

  it('a 360 px va en una columna y en pantallas anchas en grilla', () => {
    expect(reglaDe('.inicio-especies__lista')).toMatch(
      /grid-template-columns:\s*repeat\(auto-fit, minmax\(min\(100%,/,
    )
  })

  it('nada se sale de la pantalla: min-width 0 y textos que se parten', () => {
    expect(reglaDe('.inicio-especies__item')).toMatch(/min-inline-size:\s*0/)
    expect(reglaDe('.zona-tarjeta')).toMatch(/min-inline-size:\s*0/)
    for (const selector of [
      '.zona-tarjeta__nombre',
      '.zona-especie__nombre',
      '.zona-especie__cientifico',
    ]) {
      expect(reglaDe(selector), selector).toMatch(/overflow-wrap:\s*anywhere/)
    }
  })

  it('el nombre científico va en cursiva y las cantidades con números tabulares', () => {
    expect(reglaDe('.zona-especie__cientifico')).toMatch(/font-style:\s*italic/)
    expect(reglaDe('.zona-especie__cantidad')).toMatch(/tabular-nums/)
  })

  it('usa solo tokens: sin colores literales ni fuente pixel', () => {
    expect(estilosCss).not.toMatch(/#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\(/)
    expect(estilosCss).not.toContain('--fuente-pixel')
  })

  it('las tarjetas entran escalonadas (40 a 60 ms) solo con opacidad y transform, una vez', () => {
    expect(estilosCss).toMatch(/@keyframes inicio-zona-entra\s*\{\s*from\s*\{[^}]*opacity:\s*0/)
    expect(estilosCss).not.toMatch(/inicio-zona-entra[^}]*(scale|rotate|height|width|top|left)/)
    expect(estilosCss).toContain("[data-visible='true']")
    expect(estilosCss).toContain('var(--retraso-escalonado-zona)')
    const retraso = Number(/--retraso-escalonado-zona:\s*(\d+)ms/.exec(movimientoCss)?.[1])
    expect(retraso).toBeGreaterThanOrEqual(40)
    expect(retraso).toBeLessThanOrEqual(60)
  })

  it('el título del bloque no dibuja anillo de foco', () => {
    expect(estilosCss).toMatch(/\.inicio-especies__titulo:focus\s*\{[^}]*outline:\s*none/)
  })
})
