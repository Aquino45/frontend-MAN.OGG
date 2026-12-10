import tokensBase from '@/styles/tokens.css?raw'
import estilosFoto from './estilos.css?raw'
import estilosEstados from '@/compartido/estados.estilos.css?raw'
import { describe, expect, it } from 'vitest'
import estilosBase from './estilos.css?raw'
import estilosEspecie from './especie.estilos.css?raw'

// Toda la hoja de la cartilla: la base, la de la especie y la del CO₂
const estilosCss = [estilosBase, estilosEspecie].join('\n')

// Cuerpo de la primera regla cuyo selector es exactamente `selector`
function reglaDe(selector: string): string {
  const inicio = estilosCss.indexOf(`${selector} {`)
  if (inicio === -1) return ''
  return estilosCss.slice(estilosCss.indexOf('{', inicio), estilosCss.indexOf('}', inicio))
}

describe('estilos de la cartilla por especie', () => {
  it('cada hoja cabe en ~300 líneas', () => {
    for (const hoja of [estilosBase, estilosEspecie]) {
      expect(hoja.split('\n').length).toBeLessThanOrEqual(300)
    }
  })

  it('sin colores literales: todo sale de tokens', () => {
    expect(estilosCss).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i)
  })

  it('con movimiento reducido el fundido se apaga', () => {
    const reducido = estilosCss.slice(estilosCss.lastIndexOf('prefers-reduced-motion: reduce'))
    expect(reducido).toContain('.cartilla {')
    expect(reducido).toContain('animation: none')
  })

  it('la cartilla entra con un solo fundido, sin escalonado', () => {
    expect(estilosCss).toMatch(
      /\.cartilla\s*\{[^}]*animation:\s*entrada-cartilla var\(--duracion-fundido\)/,
    )
    expect(estilosCss).not.toMatch(/animation-delay|retraso-escalonado|entrada-bloque/)
  })
})

describe('cartilla a 360 px: reglas que evitan el desborde', () => {
  it('la franja puede pasar a 2 líneas', () => {
    expect(reglaDe('.cartilla__franja')).toMatch(/flex-wrap:\s*wrap/)
  })

  it('nombres y textos largos se parten en vez de desbordar', () => {
    for (const selector of [
      '.cartilla__sector',
      '.encabezado-arbol__nombre',
      '.encabezado-arbol__cientifico',
      '.texto-especie__cuerpo',
    ]) {
      expect(reglaDe(selector), selector).toMatch(/overflow-wrap:\s*anywhere/)
    }
  })

  it('los hijos de flex y grid pueden encogerse (min-width: 0)', () => {
    for (const selector of ['.cartilla__sector', '.dato-especie', '.bloque-co2__columna']) {
      expect(reglaDe(selector), selector).toMatch(/min-inline-size:\s*0/)
    }
  })

  it('«Foto pendiente» lleva el sprite más chico', () => {
    expect(estilosCss).toMatch(
      /\.foto-arbol__pendiente .sprite-arbol\s*\{[^}]*var\(--foto-glifo-pendiente\)/,
    )
  })

  it('el título que recibe el foco por programa no dibuja anillo', () => {
    expect(reglaDe('.encabezado-arbol__nombre:focus')).toMatch(/outline:\s*none/)
  })
})

describe('texto provisional', () => {
  it('se distingue sin color: borde punteado y la palabra «Texto provisional»', () => {
    expect(reglaDe('.texto-provisional')).toMatch(/border:[^;]*dashed/)
    expect(reglaDe('.texto-provisional__marca')).toMatch(/text-transform:\s*uppercase/)
  })
})

describe('cartilla: sistema de diseño', () => {
  it('«Sin dato» del bloque de CO₂ toma el color del texto del bloque', () => {
    expect(estilosCss).toMatch(/\.bloque-co2 \.sin-dato\s*\{[^}]*color:\s*var\(--color-co2-texto\)/)
  })

  it('las cifras de la cartilla usan números tabulares', () => {
    expect(estilosCss).toMatch(/tabular-nums/)
  })

  it('en un panel angosto el bloque de CO₂ se envuelve', () => {
    expect(estilosCss).toMatch(/@container \(max-width: [\d.]+rem\)/)
  })
})

describe('Cartilla: encuadre de la foto', () => {
  it('el marco es 4:5 y la foto apaisada se muestra entera', () => {
    expect(tokensBase).toMatch(/--foto-proporcion:\s*4 \/ 5;/)
    expect(estilosFoto).toMatch(/\.foto-arbol__imagen--apaisada\s*\{[^}]*object-fit:\s*contain/)
  })
})

describe('Cartilla: alto de la foto en escritorio', () => {
  const escritorio =
    /@media \(min-width: 56rem\)\s*\{[\s\S]*?max-block-size:\s*var\(--foto-alto-maximo\)/

  it('tiene un tope de 40vh para que el nombre de la especie quede a la vista', () => {
    expect(tokensBase).toMatch(/--foto-alto-maximo:\s*40vh;/)
    expect(estilosFoto).toMatch(escritorio)
  })

  it('el esqueleto de carga usa el mismo tope, así la cartilla no salta al llegar', () => {
    expect(estilosEstados).toMatch(escritorio)
  })
})
