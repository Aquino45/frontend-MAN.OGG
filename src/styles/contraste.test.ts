import { describe, expect, it } from 'vitest'
import { contraste, resolver, tokensDeTema } from '@/test/contraste'
import colores from './tokens.css?raw'

// Contraste WCAG 2.x entre pares de tokens de tokens.css, en el tema oscuro y en el claro.
const OSCURO = tokensDeTema(colores, 'oscuro')
const CLARO = tokensDeTema(colores, 'claro')

// [texto, fondo, mínimo]: 4.5 para texto normal, 3 para texto grande y elementos gráficos
const PARES_COMUNES: [string, string, number][] = [
  ['--color-texto', '--color-fondo', 4.5],
  ['--color-texto', '--color-superficie', 4.5],
  ['--color-texto', '--color-tarjeta', 4.5],
  ['--color-texto-tenue', '--color-tarjeta', 4.5],
  ['--color-texto-suave', '--color-tarjeta', 4.5],
  ['--color-texto-tenue', '--color-fondo', 4.5],
  ['--color-acento', '--color-fondo', 4.5],
  ['--color-secundario', '--color-fondo', 3],
  ['--color-co2-texto', '--color-co2-fondo', 4.5],
  ['--color-texto-sobre-realce', '--color-realce-2', 4.5],
  ['--boton-principal-texto', '--boton-principal-fondo', 4.5],
  ['--franja-contraste-texto', '--franja-contraste-fondo', 4.5],
  ['--franja-contraste-tenue', '--franja-contraste-fondo', 4.5],
  ['--franja-contraste-boton-texto', '--franja-contraste-boton-fondo', 4.5],
  ['--mapa-etiqueta-resaltada', '--mapa-relleno-resaltado', 4.5],
  ['--mapa-inicio-etiqueta-campo', '--mapa-inicio-relleno-campo', 4.5],
  ['--estado-bueno-texto', '--estado-bueno-fondo', 4.5],
  ['--estado-regular-texto', '--estado-regular-fondo', 4.5],
  ['--estado-malo-texto', '--estado-malo-fondo', 4.5],
  ['--seleccion-texto', '--seleccion-fondo', 4.5],
  ['--punto-destacado', '--mapa-relleno-resaltado', 3],
  ['--punto-destacado-borde', '--punto-destacado', 4.5],
  ['--serie-0', '--color-tarjeta', 3],
  ['--serie-1', '--color-tarjeta', 3],
  ['--serie-2', '--color-tarjeta', 3],
  ['--serie-3', '--color-tarjeta', 3],
  ['--serie-4', '--color-tarjeta', 3],
]

describe.each([
  ['oscuro', OSCURO],
  ['claro', CLARO],
])('contraste WCAG de la paleta institucional (tema %s)', (_, tokens) => {
  it.each(PARES_COMUNES)('%s sobre %s ≥ %s:1', (texto, fondo, minimo) => {
    expect(contraste(tokens, texto, fondo)).toBeGreaterThanOrEqual(minimo)
  })
})

describe('mapa de Inicio por tema', () => {
  it('oscuro: nota y etiqueta sobre el relleno de ejemplo ≥ 4.5:1', () => {
    expect(
      contraste(OSCURO, '--mapa-inicio-etiqueta', '--mapa-inicio-relleno-ejemplo'),
    ).toBeGreaterThanOrEqual(4.5)
    expect(
      contraste(OSCURO, '--mapa-inicio-nota', '--mapa-inicio-relleno-ejemplo'),
    ).toBeGreaterThanOrEqual(4.5)
  })

  it('claro: nota y etiqueta sobre el relleno de ejemplo ≥ 4.5:1', () => {
    expect(
      contraste(CLARO, '--mapa-inicio-etiqueta', '--mapa-inicio-relleno-ejemplo'),
    ).toBeGreaterThanOrEqual(4.5)
    expect(
      contraste(CLARO, '--mapa-inicio-nota', '--mapa-inicio-relleno-ejemplo'),
    ).toBeGreaterThanOrEqual(4.5)
  })
})

describe('la paleta institucional', () => {
  it('usa los 4 colores oficiales de la UPeU (RGB)', () => {
    const canales = (token: string) => resolver(`var(${token})`, OSCURO)
    expect(canales('--upeu-azul')).toEqual([0, 51, 102])
    expect(canales('--upeu-celeste')).toEqual([0, 159, 227])
    expect(canales('--upeu-amarillo')).toEqual([255, 219, 10])
    expect(canales('--upeu-ambar')).toEqual([247, 168, 0])
  })
})
