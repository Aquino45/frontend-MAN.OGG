import { describe, expect, it } from 'vitest'
import estilosCss from './colaboradores.estilos.css?raw'
import estilosInicio from './estilos.css?raw'

describe('estilos de la franja de colaboradores de Inicio', () => {
  it('Inicio importa su archivo de estilos', () => {
    expect(estilosInicio).toContain("@import './colaboradores.estilos.css'")
  })

  it('usa solo tokens: sin colores literales', () => {
    expect(estilosCss).not.toMatch(/#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\(/)
  })

  it('no quita el contorno del foco y el enlace lo muestra', () => {
    expect(estilosCss).not.toMatch(/outline\s*:\s*(none|0)/)
    expect(estilosCss).toMatch(/\.franja-colaboradores__enlace:focus-visible/)
  })

  it('no deja nada fijo que desborde a 360 px', () => {
    expect(estilosCss).not.toMatch(/(?:^|[^-])(?:min-)?width\s*:\s*\d{3,}px/)
  })

  it('el título «Colaboradores» es grande, como los de otras secciones de Inicio, con tokens', () => {
    const regla = estilosCss.slice(
      estilosCss.indexOf('.franja-colaboradores__titulo {'),
      estilosCss.indexOf('}', estilosCss.indexOf('.franja-colaboradores__titulo {')),
    )
    expect(regla).toMatch(/font-family:\s*var\(--fuente-display\)/)
    expect(regla).toMatch(/font-weight:\s*800/)
    expect(regla).toMatch(/font-size:\s*var\(--texto-cabecera\)/)
    expect(regla).toMatch(/color:\s*var\(--color-texto\)/)
    expect(regla).not.toMatch(/uppercase|--texto-xs/)
  })
})
