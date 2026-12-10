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

  it('los grupos del levantamiento van en una cuadrícula de una columna a 360 px, cada uno como tarjeta', () => {
    expect(reglaDe('.equipo-grupos')).toMatch(
      /grid-template-columns:\s*repeat\(auto-fit, minmax\(min\(100%,/,
    )
    expect(reglaDe('.equipo-grupo')).toMatch(/background:\s*var\(--color-tarjeta\)/)
    expect(reglaDe('.equipo-grupo')).toMatch(/min-inline-size:\s*0/)
    expect(reglaDe('.equipo-lista__persona')).toMatch(/overflow-wrap:\s*anywhere/)
  })

  it('la etiqueta de la persona es un rótulo pequeño y en mayúsculas, con color de token', () => {
    const regla = reglaDe('.persona__etiqueta')
    expect(regla).toMatch(/font-size:\s*var\(--texto-xs\)/)
    expect(regla).toMatch(/text-transform:\s*uppercase/)
    expect(regla).toMatch(/color:\s*var\(--color-texto-suave\)/)
  })

  it('ya no hay estilo para nombres pendientes', () => {
    expect(estilosCss).not.toMatch(/persona__nombre--pendiente/)
  })

  it('el logo queda centrado en su tarjeta y nada se sale por la derecha', () => {
    const imagen = reglaDe('.logo-colaborador__imagen')
    expect(imagen).toMatch(/min-inline-size:\s*0/)
    expect(imagen).toMatch(/max-inline-size:\s*100%/)
    expect(imagen).toMatch(/margin-inline:\s*auto/)
    expect(imagen).toMatch(/object-position:\s*center/)
    expect(reglaDe('.logo-colaborador')).toMatch(/justify-content:\s*center/)
    expect(reglaDe('.logo-colaborador')).toMatch(/overflow:\s*hidden/)
    expect(reglaDe('.colaboradores__logo')).toMatch(/min-inline-size:\s*0/)
    expect(reglaDe('.colaboradores__logos')).toMatch(/minmax\(min\(100%,/)
  })
})
