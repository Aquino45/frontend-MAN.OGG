import { describe, expect, it } from 'vitest'
import { SATELITE_CLASE_MARCADOR_ARBOL } from '@/config/satelite'
import esqueletoCss from './esqueleto.estilos.css?raw'
import sateliteCss from './satelite.estilos.css?raw'

const sinComentarios = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '')
const css = sinComentarios(esqueletoCss)

describe('estilos del esqueleto del mapa', () => {
  it('durante la espera reserva el lugar sin verse', () => {
    expect(css).toMatch(/\[data-fase='espera'\]\s*\{[^}]*visibility:\s*hidden/)
  })

  it('se va con un fundido de opacidad, con la duración que le pasan las constantes', () => {
    expect(css).toMatch(
      /\[data-fase='saliendo'\]\s*\{[^}]*animation:[^;]*var\(--esqueleto-fundido-duracion\)/,
    )
    expect(css).toMatch(/@keyframes esqueleto-sale\s*\{\s*to\s*\{[^}]*opacity:\s*0/)
  })

  it('el brillo recorre la forma moviéndose solo con transform y con su duración por variable', () => {
    expect(css).toMatch(
      /\.esqueleto-mapa__brillo\s*\{[^}]*animation:[^;]*var\(--esqueleto-brillo-duracion\)/,
    )
    const cuadros = /@keyframes esqueleto-brillo\s*\{([\s\S]*?\})\s*\}/.exec(css)?.[1] ?? ''
    expect(cuadros).toContain('transform')
    expect(cuadros).not.toMatch(/opacity|background-position|left|width/)
  })

  it('con «reducir movimiento» no hay brillo ni fundidos', () => {
    const reducido = /@media \(prefers-reduced-motion: reduce\)\s*\{([\s\S]*)\}\s*$/.exec(css)?.[1]
    expect(reducido).toBeDefined()
    expect(reducido).toMatch(/\.esqueleto-mapa__brillo[^{]*\{[^}]*display:\s*none/)
    expect(reducido).toMatch(/animation:\s*none/)
  })

  it('no escribe duraciones ni colores a mano: todo llega por variables', () => {
    expect(css).not.toMatch(/\d+m?s\b/)
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i)
  })

  it('la cubierta de Calles y Satélite ocupa la misma caja que el marco del mapa', () => {
    const satelite = sinComentarios(sateliteCss)
    expect(satelite).toMatch(/\.mapa-satelite__marco,\s*\.vista-mapa__cubierta\s*\{[^}]*block-size/)
  })
})

describe('estilos de los marcadores de árbol', () => {
  it('lo que se toca es el punto, no la caja del marcador (que usa la clase de las constantes)', () => {
    const satelite = sinComentarios(sateliteCss)
    expect(satelite).toMatch(
      new RegExp(`\\.${SATELITE_CLASE_MARCADOR_ARBOL},[^{]*\\{[^}]*pointer-events:\\s*none`),
    )
    expect(satelite).toMatch(
      new RegExp(
        `\\.${SATELITE_CLASE_MARCADOR_ARBOL} \\.punto-arbol\\s*\\{[^}]*pointer-events:\\s*auto`,
      ),
    )
  })
})
