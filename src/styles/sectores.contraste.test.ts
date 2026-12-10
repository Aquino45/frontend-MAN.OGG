// La paleta de los sectores (`--sector-color-N`) se lee a ojo sobre el mapa: este test comprueba, con la
// fórmula de WCAG 2.x, que cada color se ve contra el fondo y la superficie de su tema y que los 8 se
// distinguen entre sí. Resuelve los tokens de `tokens.css` tal como los resolvería el navegador.
import { describe, expect, it } from 'vitest'
import { SECTOR_COLORES_CANTIDAD } from '@/config/constantes'
import coloresCss from './tokens.css?raw'
import sectoresCss from './sectores.tokens.css?raw'

type Rgb = [number, number, number]
type Tokens = Map<string, string>

const CONTRASTE_MINIMO_GRAFICO = 3
const CONTRASTE_MINIMO_TEXTO = 4.5
// Distancia mínima entre dos colores de la paleta (CIE76 en Lab)
const DIFERENCIA_MINIMA_ENTRE_COLORES = 20

const css = `${coloresCss}\n${sectoresCss}`.replace(/\/\*[\s\S]*?\*\//g, '')

function declaraciones(selector: string): Tokens {
  const tokens: Tokens = new Map()
  const bloque = new RegExp(`${selector.replace(/[[\]]/g, '\\$&')}\\s*\\{([^}]*)\\}`, 'g')
  for (const [, cuerpo] of css.matchAll(bloque)) {
    for (const [, nombre, valor] of cuerpo.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
      tokens.set(nombre, valor.trim())
    }
  }
  return tokens
}

const oscuro = declaraciones(':root')
const claro = new Map([...oscuro, ...declaraciones(":root[data-tema='claro']")])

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

function resolver(valor: string, tokens: Tokens): Rgb {
  const texto = valor.trim()
  const hex = /^#([0-9a-f]{6})$/i.exec(texto)
  if (hex) return [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16)) as Rgb
  const variable = /^var\((--[a-z0-9-]+)\)$/.exec(texto)
  if (variable) {
    const definido = tokens.get(variable[1])
    if (definido === undefined) throw new Error(`Falta el token ${variable[1]}`)
    return resolver(definido, tokens)
  }
  const mezcla = /^color-mix\(in srgb,(.*)\)$/s.exec(texto)
  if (mezcla) {
    const [primero, segundo] = partirArgumentos(mezcla[1])
    const [colorA, porcentajeA] = primero.split(/\s+(?=[\d.]+%$)/)
    const [colorB] = segundo.split(/\s+(?=[\d.]+%$)/)
    const peso = parseFloat(porcentajeA) / 100
    const a = resolver(colorA, tokens)
    const b = resolver(colorB, tokens)
    return a.map((canal, i) => canal * peso + b[i] * (1 - peso)) as Rgb
  }
  throw new Error(`No sé resolver «${texto}»`)
}

function luminancia(color: Rgb): number {
  const [r, g, b] = color.map((canal) => {
    const c = canal / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contraste(a: Rgb, b: Rgb): number {
  const [claroL, oscuroL] = [luminancia(a), luminancia(b)].sort((x, y) => y - x)
  return (claroL + 0.05) / (oscuroL + 0.05)
}

function lab(color: Rgb): Rgb {
  const [r, g, b] = color.map((canal) => {
    const c = canal / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047)
  const y = f(0.2126 * r + 0.7152 * g + 0.0722 * b)
  const z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883)
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)]
}

function diferencia(a: Rgb, b: Rgb): number {
  const [la, lb] = [lab(a), lab(b)]
  return Math.hypot(la[0] - lb[0], la[1] - lb[1], la[2] - lb[2])
}

function mezclarSobre(color: Rgb, fondo: Rgb, porcentaje: number): Rgb {
  return color.map((canal, i) => (canal * porcentaje + fondo[i] * (100 - porcentaje)) / 100) as Rgb
}

const INDICES = Array.from({ length: SECTOR_COLORES_CANTIDAD }, (_, i) => i)

describe.each([
  ['oscuro', oscuro],
  ['claro', claro],
] as const)('paleta de los sectores (tema %s)', (_tema, tokens) => {
  const colores = INDICES.map((i) => resolver(`var(--sector-color-${i})`, tokens))
  const fondo = resolver('var(--color-fondo)', tokens)
  const superficie = resolver('var(--color-superficie)', tokens)
  const texto = resolver('var(--color-texto)', tokens)

  it('define un color por cada posición de la paleta', () => {
    for (const i of INDICES) expect(tokens.has(`--sector-color-${i}`)).toBe(true)
  })

  it.each(INDICES)('el color %i se ve contra el fondo y la superficie (3:1)', (i) => {
    expect(contraste(colores[i], fondo)).toBeGreaterThanOrEqual(CONTRASTE_MINIMO_GRAFICO)
    expect(contraste(colores[i], superficie)).toBeGreaterThanOrEqual(CONTRASTE_MINIMO_GRAFICO)
  })

  it('dos colores de la paleta nunca se parecen', () => {
    for (const i of INDICES) {
      for (const j of INDICES.filter((otro) => otro > i)) {
        expect(diferencia(colores[i], colores[j]), `colores ${i} y ${j}`).toBeGreaterThanOrEqual(
          DIFERENCIA_MINIMA_ENTRE_COLORES,
        )
      }
    }
  })

  it('el nombre del sector se lee sobre su relleno, en reposo y activo (4.5:1)', () => {
    const porcentajes = ['--sector-relleno-reposo', '--sector-relleno-activo'].map((nombre) => {
      const valor = tokens.get(nombre)
      expect(valor, nombre).toMatch(/^\d+%$/)
      return parseInt(valor ?? '0', 10)
    })
    for (const color of colores) {
      for (const porcentaje of porcentajes) {
        for (const base of [fondo, superficie]) {
          expect(contraste(texto, mezclarSobre(color, base, porcentaje))).toBeGreaterThanOrEqual(
            CONTRASTE_MINIMO_TEXTO,
          )
        }
      }
    }
  })
})
