import { describe, expect, it } from 'vitest'
import tokens from '@/styles/tokens.css?raw'
import base from './estilos.css?raw'
import mapa from './mapa.estilos.css?raw'

const css = mapa.replace(/\/\*[\s\S]*?\*\//g, '')
const regla = (hoja: string, selector: string) =>
  new RegExp(`${selector.replace(/[.:()[\]]/g, '\\$&')}\\s*\\{([^}]*)\\}`).exec(hoja)?.[1] ?? ''

describe('mapa de Inicio: color por sector', () => {
  it('cada forma se rellena con el color de su sector, con borde claro de 2 px', () => {
    expect(css).toMatch(/\.inicio-sector__forma\s*\{[^}]*fill:\s*var\(--sector-solido\)/)
    expect(css).toMatch(/\.inicio-sector__forma\s*\{[^}]*stroke:\s*var\(--mapa-inicio-borde\)/)
    expect(tokens).toMatch(/--mapa-inicio-borde:\s*var\(--blanco\)/)
    expect(tokens).not.toMatch(/--mapa-inicio-borde:\s*var\(--upeu-azul\)/)
    expect(tokens).toMatch(/--mapa-inicio-grosor-borde:\s*2;/)
  })

  it('el rótulo es blanco y su halo es del color del sector', () => {
    expect(regla(css, '.inicio-sector__texto')).toMatch(/stroke:\s*var\(--sector-solido\)/)
    expect(tokens).toMatch(/--mapa-inicio-etiqueta:\s*var\(--blanco\)/)
  })

  it('hover y foco: relleno más intenso y además borde más grueso', () => {
    for (const estado of ['hover', 'focus-visible']) {
      const reglas = [
        ...css.matchAll(new RegExp(`\\.inicio-sector:${estado}[^{]*\\{([^}]*)\\}`, 'g')),
      ]
        .map(([, cuerpo]) => cuerpo)
        .join()
      expect(reglas, estado).toMatch(/fill:\s*color-mix\([^;]*--sector-solido-sombra/)
      expect(reglas, estado).toMatch(/stroke-width:\s*var\(--mapa-grosor-foco\)/)
    }
  })

  it('los provisionales siguen punteados', () => {
    expect(css).toMatch(
      /\.inicio-sector--provisional \.inicio-sector__forma\s*\{[^}]*stroke-dasharray/,
    )
  })

  it('la leyenda distingue por el borde (continuo o punteado), sin ningún color de sector', () => {
    const definido = /\.inicio-leyenda__muestra--definido\s*\{([^}]*)\}/.exec(base)?.[1] ?? ''
    const provisional = /\.inicio-leyenda__muestra--provisional\s*\{([^}]*)\}/.exec(base)?.[1] ?? ''
    expect(definido).toMatch(/solid/)
    expect(provisional).toMatch(/dashed/)
    expect(definido + provisional).not.toMatch(/--sector-|--mapa-inicio-relleno|background/)
  })
})
