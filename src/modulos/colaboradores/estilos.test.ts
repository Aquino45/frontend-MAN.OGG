import { describe, expect, it } from 'vitest'
import estilosCss from './estilos.css?raw'

function reglaDe(selector: string): string {
  const inicio = estilosCss.indexOf(`${selector} {`)
  if (inicio === -1) return ''
  return estilosCss.slice(estilosCss.indexOf('{', inicio), estilosCss.indexOf('}', inicio))
}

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

  it('una columna a 360 px y varias en pantallas anchas, sin desbordar', () => {
    expect(reglaDe('.colaboradores__logos')).toMatch(/repeat\(auto-fit, minmax\(min\(100%,/)
    expect(reglaDe('.colaboradores')).toMatch(/min-inline-size:\s*0/)
  })

  it('el nivel provisional lleva borde punteado, no solo color', () => {
    expect(estilosCss).toMatch(/\[data-provisional='true'\][^{]*\{[^}]*dashed/)
  })

  it('la lista de apoyo de campo va en una o dos columnas que se leen de arriba abajo, sin desbordar', () => {
    const regla = reglaDe('.equipo-lista')
    expect(regla).toMatch(/columns:\s*2\s+\d+(\.\d+)?rem/)
    expect(regla).not.toMatch(/grid/)
    expect(reglaDe('.equipo-lista__persona')).toMatch(/break-inside:\s*avoid/)
    expect(reglaDe('.equipo-lista__persona')).toMatch(/overflow-wrap:\s*anywhere/)
  })

  it('ya no hay estilo para nombres pendientes', () => {
    expect(estilosCss).not.toMatch(/persona__nombre--pendiente/)
  })
})
