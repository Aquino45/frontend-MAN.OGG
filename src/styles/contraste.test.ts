import { describe, expect, it } from 'vitest'
import colores from './tokens.css?raw'

// Resuelve los tokens de color de tokens.css (hex, var() y color-mix en srgb) y calcula el
// contraste WCAG 2.x entre pares de ellos, en el tema oscuro y en el claro.
type Rgb = [number, number, number]

function bloque(selector: string): Map<string, string> {
  const mapa = new Map<string, string>()
  const patron = new RegExp(`${selector.replace(/[[\]'.]/g, '\\$&')}\\s*\\{([\\s\\S]*?)\\n\\}`, 'g')
  for (const [, cuerpo] of colores.matchAll(patron)) {
    for (const [, nombre, valor] of cuerpo.matchAll(/(--[\w-]+):\s*([^;]+);/g)) {
      mapa.set(nombre, valor.trim().replace(/\s+/g, ' '))
    }
  }
  return mapa
}

const OSCURO = bloque(':root')
const CLARO = new Map([...OSCURO, ...bloque(":root[data-tema='claro']")])

function partirArgumentos(texto: string): string[] {
  const partes: string[] = []
  let profundidad = 0
  let actual = ''
  for (const caracter of texto) {
    if (caracter === '(') profundidad++
    if (caracter === ')') profundidad--
    if (caracter === ',' && profundidad === 0) {
      partes.push(actual.trim())
      actual = ''
    } else actual += caracter
  }
  partes.push(actual.trim())
  return partes
}

function resolver(valor: string, tokens: Map<string, string>): Rgb {
  const texto = valor.trim()
  const referencia = texto.match(/^var\((--[\w-]+)\)$/)
  if (referencia) return resolver(tokens.get(referencia[1]) ?? '', tokens)
  const hex = texto.match(/^#([0-9a-f]{6})$/i)
  if (hex) return [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16)) as Rgb
  const mezcla = texto.match(/^color-mix\(in srgb, (.*)\)$/)
  if (mezcla) {
    const [primero, segundo] = partirArgumentos(mezcla[1]).slice(0, 2)
    const porcentaje = Number(primero.match(/(\d+(?:\.\d+)?)%\s*$/)?.[1]) / 100
    const a = resolver(primero.replace(/\s*[\d.]+%\s*$/, ''), tokens)
    const b = resolver(segundo, tokens)
    return a.map((canal, i) => canal * porcentaje + b[i] * (1 - porcentaje)) as Rgb
  }
  throw new Error(`No se pudo resolver «${valor}»`)
}

function luminancia([r, g, b]: Rgb): number {
  const lineal = (canal: number) => {
    const c = canal / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * lineal(r) + 0.7152 * lineal(g) + 0.0722 * lineal(b)
}

function contraste(tokens: Map<string, string>, texto: string, fondo: string): number {
  const [a, b] = [texto, fondo].map((token) => luminancia(resolver(`var(${token})`, tokens)))
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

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
