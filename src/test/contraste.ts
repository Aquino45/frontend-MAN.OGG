// Ayudas de los tests de contraste: resuelven los tokens de color de las hojas de tokens (hex, var()
// y color-mix en srgb) y calculan el contraste WCAG 2.x entre dos de ellos.
export type Rgb = [number, number, number]
export type Tokens = Map<string, string>

// Propiedades --x de todos los bloques que empiezan con `selector` (por ejemplo ':root')
export function bloque(css: string, selector: string): Tokens {
  const mapa: Tokens = new Map()
  const escapado = selector.replace(/[[\]'.]/g, String.raw`\$&`)
  const patron = new RegExp(String.raw`${escapado}\s*\{([\s\S]*?)\n\}`, 'g')
  for (const [, cuerpo] of css.matchAll(patron)) {
    for (const [, nombre, valor] of cuerpo.matchAll(/(--[\w-]+):\s*([^;]+);/g)) {
      mapa.set(nombre, valor.trim().replace(/\s+/g, ' '))
    }
  }
  return mapa
}

// Los tokens de un tema: el oscuro es :root y el claro le suma lo que redefine :root[data-tema='claro']
export function tokensDeTema(css: string, tema: 'oscuro' | 'claro'): Tokens {
  const oscuro = bloque(css, ':root')
  return tema === 'oscuro'
    ? oscuro
    : new Map([...oscuro, ...bloque(css, ":root[data-tema='claro']")])
}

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

export function resolver(valor: string, tokens: Tokens): Rgb {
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

export function contraste(tokens: Tokens, texto: string, fondo: string): number {
  const [a, b] = [texto, fondo].map((token) => luminancia(resolver(`var(${token})`, tokens)))
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}
