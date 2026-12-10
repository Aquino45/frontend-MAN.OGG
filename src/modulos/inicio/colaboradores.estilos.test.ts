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

  it('la franja usa la pirámide compacta: sus propios anchos de token y sin cuadrícula', () => {
    for (let escalon = 1; escalon <= 4; escalon++) {
      expect(estilosCss).toMatch(
        new RegExp(
          `\\.franja-colaboradores__niveles\\s+\\.colaboradores__nivel\\[data-escalon='${escalon}'\\]\\s*\\{[^}]*var\\(--piramide-compacta-ancho-${escalon}\\)`,
        ),
      )
    }
    expect(estilosCss).not.toMatch(/repeat\(auto-fit|grid-template/)
  })
})
