import { describe, expect, it } from 'vitest'
import estilosCss from './estilos.css?raw'

// Cuerpo de la primera regla cuyo selector es exactamente `selector`
function reglaDe(selector: string): string {
  const inicio = estilosCss.indexOf(`${selector} {`)
  if (inicio === -1) return ''
  return estilosCss.slice(estilosCss.indexOf('{', inicio), estilosCss.indexOf('}', inicio))
}

describe('estilos de Explorar', () => {
  it('los controles miden al menos 44 px y usan solo tokens', () => {
    expect(reglaDe('.explorar-control')).toMatch(/min-block-size:\s*var\(--tamano-control\)/)
    expect(estilosCss).not.toMatch(/#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\(/)
    expect(estilosCss).not.toContain('--fuente-pixel')
  })

  it('una columna a 360 px y grilla en pantallas anchas', () => {
    expect(reglaDe('.explorar__lista')).toMatch(
      /grid-template-columns:\s*repeat\(auto-fill, minmax\(min\(100%,/,
    )
    expect(reglaDe('.explorar-filtros')).toMatch(/repeat\(auto-fit, minmax\(min\(100%,/)
  })

  it('nada se sale de la pantalla: min-width 0 y textos que se parten', () => {
    for (const selector of ['.explorar-campo', '.explorar__item', '.explorar-especie__cuerpo']) {
      expect(reglaDe(selector), selector).toMatch(/min-inline-size:\s*0/)
    }
    for (const selector of [
      '.explorar-especie__nombre',
      '.explorar-especie__cientifico',
      '.explorar-especie__sector',
      '.explorar__titulo',
    ]) {
      expect(reglaDe(selector), selector).toMatch(/overflow-wrap:\s*anywhere/)
    }
  })

  it('las tarjetas son planas, no son enlaces y no reaccionan al cursor', () => {
    const tarjeta = reglaDe('.explorar-especie')
    expect(tarjeta).toMatch(/background:\s*var\(--color-tarjeta\)/)
    expect(tarjeta).toMatch(/border-radius:\s*var\(--radio-tarjeta\)/)
    expect(tarjeta).not.toMatch(/box-shadow/)
    expect(estilosCss).not.toContain('.explorar-especie:active')
    expect(estilosCss).not.toContain('.explorar-especie:hover')
    expect(estilosCss).not.toContain('explorar-casilla')
  })

  it('el nombre científico va en cursiva y los números alineados', () => {
    expect(reglaDe('.explorar-especie__cientifico')).toMatch(/font-style:\s*italic/)
    expect(reglaDe('.explorar__contador')).toMatch(/tabular-nums/)
  })
})

describe('sello de ejemplo en la tarjeta', () => {
  it('siempre empieza su propio renglón: el margen lo saca de la línea del estado', () => {
    expect(estilosCss).toMatch(
      /\.explorar-especie__marcas \.sello-demo\s*\{[^}]*margin-inline-end:\s*100%/,
    )
  })

  // El margen le quita ancho disponible: sin esto el texto del sello se parte en dos líneas
  it('y en una sola línea', () => {
    expect(estilosCss).toMatch(
      /\.explorar-especie__marcas \.sello-demo\s*\{[^}]*white-space:\s*nowrap/,
    )
  })
})
