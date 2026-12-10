import { describe, expect, it } from 'vitest'
import estilosCss from './estilos.css?raw'

function reglaDe(selector: string): string {
  const inicio = estilosCss.indexOf(`${selector} {`)
  if (inicio === -1) return ''
  return estilosCss.slice(estilosCss.indexOf('{', inicio), estilosCss.indexOf('}', inicio))
}

// Solo la sección de los logos institucionales (la del equipo sí usa cuadrícula)
const seccionLogos = estilosCss.slice(
  estilosCss.indexOf('Colaboradores institucionales'),
  estilosCss.indexOf('/* ---------- Equipo'),
)

describe('estilos de Colaboradores', () => {
  it('usa solo tokens: sin colores literales', () => {
    expect(estilosCss).not.toMatch(/#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\(/)
  })

  it('no quita el contorno del foco', () => {
    expect(estilosCss).not.toMatch(/outline\s*:\s*(none|0)/)
  })

  it('el logo del tema que no toca se esconde, igual que el logo de la UPeU', () => {
    expect(reglaDe('.logo-colaborador__imagen')).toMatch(/display:\s*none/)
    expect(reglaDe('.logo-colaborador__imagen--oscuro')).toMatch(/display:\s*block/)
    expect(estilosCss).toMatch(
      /:root\[data-tema='claro'\]\s+\.logo-colaborador__imagen--claro\s*\{[^}]*display:\s*block/,
    )
    expect(estilosCss).toMatch(
      /:root\[data-tema='claro'\]\s+\.logo-colaborador__imagen--oscuro\s*\{[^}]*display:\s*none/,
    )
  })

  it('el contorno claro solo se dibuja en el tema oscuro', () => {
    expect(estilosCss).toMatch(
      /\.logo-colaborador--contorno\s+\.logo-colaborador__imagen--oscuro\s*\{[^}]*drop-shadow/,
    )
  })

  it('es una pirámide: filas centradas con flex, sin cuadrícula ni recuadros', () => {
    expect(reglaDe('.colaboradores__niveles')).toMatch(/align-items:\s*center/)
    expect(reglaDe('.colaboradores__logos')).toMatch(/display:\s*flex/)
    expect(reglaDe('.colaboradores__logos')).toMatch(/justify-content:\s*center/)
    expect(reglaDe('.colaboradores__logos')).not.toMatch(/grid/)
    expect(seccionLogos).not.toMatch(/repeat\(auto-fit/)
    expect(reglaDe('.colaboradores__logo')).not.toMatch(/background|border/)
    expect(reglaDe('.logo-colaborador')).not.toMatch(/background|border(?!-radius)/)
  })

  it('cada escalón usa su ancho de token, sin porcentajes fijos', () => {
    for (let escalon = 1; escalon <= 4; escalon++) {
      expect(estilosCss).toMatch(
        new RegExp(
          `\\.colaboradores__nivel\\[data-escalon='${escalon}'\\]\\s*\\{[^}]*var\\(--piramide-ancho-${escalon}\\)`,
        ),
      )
    }
    expect(seccionLogos).not.toMatch(/(?:inline-size|width)\s*:\s*(?!100%)\d+%/)
  })

  it('no desborda a 360 px: todo puede encogerse', () => {
    expect(reglaDe('.colaboradores')).toMatch(/min-inline-size:\s*0/)
    expect(reglaDe('.colaboradores__nivel')).toMatch(/min-inline-size:\s*0/)
    expect(reglaDe('.logo-colaborador__imagen')).toMatch(/inline-size:\s*100%/)
  })

  it('el nivel provisional lleva borde punteado, no solo color', () => {
    expect(estilosCss).toMatch(/\[data-provisional='true'\][^{]*\{[^}]*dashed/)
  })
})
