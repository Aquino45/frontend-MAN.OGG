import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SPRITE_GENERICO, SPRITES_POR_ESPECIE, TEXTOS_MARCA } from '@/config/constantes'
import escalaTokens from '@/styles/escala.tokens.css?raw'
import follajeCss from '@/styles/follaje.tokens.css?raw'
import faviconSvg from '../../../public/favicon.svg?raw'
import tokensCss from '@/styles/tokens.css?raw'
import marcaCss from './marca.estilos.css?raw'
import { capasDeFilas } from './capasDeFilas'
import { claveSpriteDeEspecie } from './claveSprite'
import { CoMarca } from './CoMarca'
import { SimboloLogo } from './SimboloLogo'
import { SIMBOLO_LOGO, SIMBOLO_MINIMO } from './simbolo.datos'
import { SpriteArbol } from './SpriteArbol'
import { SPRITES, type LadoSprite } from './sprites.datos'

// Las letras que el CSS sabe pintar
const LETRAS_CON_COLOR = [...marcaCss.matchAll(/\.marca-px--(\w)/g)].map(([, letra]) => letra)

function comprobarRejilla(filas: readonly string[], ancho: number, alto: number) {
  expect(filas).toHaveLength(alto)
  for (const fila of filas) {
    expect(fila).toHaveLength(ancho)
    for (const letra of fila) {
      if (letra !== '.') expect(LETRAS_CON_COLOR).toContain(letra)
    }
  }
}

describe('sprites por especie', () => {
  const claves = Object.keys(SPRITES) as (keyof typeof SPRITES)[]

  it('hay uno por especie del mapeo más el genérico', () => {
    expect(new Set(claves)).toEqual(new Set([...Object.keys(SPRITES_POR_ESPECIE), SPRITE_GENERICO]))
  })

  it.each([16, 32] as LadoSprite[])(
    'todos tienen rejilla de %i x %i y solo letras con color',
    (lado) => {
      for (const clave of claves) comprobarRejilla(SPRITES[clave][lado], lado, lado)
    },
  )

  it('cada sprite se distingue de los demás en los dos tamaños', () => {
    for (const lado of [16, 32] as LadoSprite[]) {
      const dibujos = claves.map((clave) => SPRITES[clave][lado].join('|'))
      expect(new Set(dibujos).size).toBe(claves.length)
    }
  })

  it('el genérico se distingue del ficus por la silueta', () => {
    expect(SPRITES.generico[16].join('\n')).not.toEqual(SPRITES.ficus[16].join('\n'))
  })

  it.each([16, 32] as LadoSprite[])(
    'usa solo los tonos del follaje y la corteza, sin la paleta del GIF (%i)',
    (lado) => {
      for (const clave of claves) {
        const letras = new Set(SPRITES[clave][lado].join(''))
        for (const vieja of 'COMTB') expect(letras.has(vieja)).toBe(false)
        // Todo sprite lleva el contorno de la copa, la corteza y el borde del tronco
        for (const letra of 'KQR') expect(letras.has(letra)).toBe(true)
      }
    },
  )

  it.each([16, 32] as LadoSprite[])(
    'el contorno rodea la copa: ninguna celda de tono toca el vacío (%i)',
    (lado) => {
      for (const clave of claves) {
        const filas = SPRITES[clave][lado]
        const copa = (x: number, y: number) => 'SELKA'.includes(filas[y]?.[x] ?? '.')
        filas.forEach((fila, y) =>
          [...fila].forEach((letra, x) => {
            if (!'SEL'.includes(letra)) return
            expect([copa(x + 1, y), copa(x - 1, y), copa(x, y + 1), copa(x, y - 1)]).not.toContain(
              false,
            )
          }),
        )
      }
    },
  )

  it('palma, huarango y molle llevan su rasgo de acento; ficus y genérico no', () => {
    for (const lado of [16, 32] as LadoSprite[]) {
      for (const clave of ['palma', 'huarango', 'molle'] as const) {
        expect(SPRITES[clave][lado].join('')).toContain('A')
      }
      for (const clave of ['ficus', 'generico'] as const) {
        expect(SPRITES[clave][lado].join('')).not.toContain('A')
      }
    }
  })

  it('cada especie tiene su verde propio en los tokens y en el CSS', () => {
    for (const clave of ['palma', 'huarango', 'molle', 'ficus']) {
      expect(marcaCss).toContain(`.sprite-arbol[data-especie='${clave}']`)
      expect(follajeCss).toContain(`--follaje-${clave}-medio:`)
    }
  })
})

describe('claveSpriteDeEspecie', () => {
  it('elige por el género del nombre científico', () => {
    expect(claveSpriteDeEspecie('Roystonea regia', null)).toBe('palma')
    expect(claveSpriteDeEspecie('Prosopis pallida', 'Huarango')).toBe('huarango')
    expect(claveSpriteDeEspecie('Schinus', null)).toBe('molle')
    expect(claveSpriteDeEspecie('  FICUS benjamina', null)).toBe('ficus')
  })

  it('elige por alias del nombre común, sin tildes ni mayúsculas', () => {
    expect(claveSpriteDeEspecie(null, 'Palma Real')).toBe('palma')
    expect(claveSpriteDeEspecie(null, 'Molle serrano')).toBe('molle')
    expect(claveSpriteDeEspecie(null, 'Algarrobo')).toBe('huarango')
    expect(claveSpriteDeEspecie(undefined, 'Higuera')).toBe('ficus')
  })

  it('el alias cuenta como palabra completa: «ficusal» no es ficus', () => {
    expect(claveSpriteDeEspecie(null, 'Ficusal')).toBe(SPRITE_GENERICO)
  })

  it('sin coincidencia o sin nombres, el genérico', () => {
    expect(claveSpriteDeEspecie('Cedrela odorata', 'Cedro')).toBe(SPRITE_GENERICO)
    expect(claveSpriteDeEspecie(null, null)).toBe(SPRITE_GENERICO)
    expect(claveSpriteDeEspecie('', '')).toBe(SPRITE_GENERICO)
  })

  it('el género manda sobre el alias', () => {
    expect(claveSpriteDeEspecie('Prosopis pallida', 'Palma real')).toBe('huarango')
  })
})

describe('capasDeFilas', () => {
  it('arma un solo trazo por color y no repite el cálculo', () => {
    const filas = ['CC.', '.OC']
    const capas = capasDeFilas(filas)
    expect(capas.map(({ letra }) => letra).sort()).toEqual(['C', 'O'])
    expect(capasDeFilas(filas)).toBe(capas)
    expect(capas.find(({ letra }) => letra === 'C')?.trazo).toBe('M0 0h2v1h-2zM2 1h1v1h-1z')
  })
})

describe('SpriteArbol', () => {
  it('es decorativo, sin texto, y dice qué sprite usa', () => {
    const { container } = render(<SpriteArbol nombreCientifico="Roystonea regia" />)
    const dibujo = container.querySelector('svg')
    expect(dibujo).toHaveAttribute('aria-hidden', 'true')
    expect(dibujo).toHaveAttribute('data-especie', 'palma')
    expect(dibujo?.textContent).toBe('')
  })

  it('se dibuja en la rejilla del tamaño pedido y solo con trazos', () => {
    const { container } = render(<SpriteArbol lado={32} />)
    expect(container.querySelector('svg')).toHaveAttribute('viewBox', '0 0 32 32')
    expect(container.querySelectorAll('svg rect')).toHaveLength(0)
    expect(container.querySelector('svg')).toHaveAttribute('data-especie', SPRITE_GENERICO)
  })
})

describe('símbolo del logo', () => {
  it('es una rejilla con colores válidos y la insignia lleva su check', () => {
    comprobarRejilla(SIMBOLO_LOGO, SIMBOLO_LOGO[0].length, SIMBOLO_LOGO.length)
    expect(SIMBOLO_LOGO.join('')).toMatch(/Z/)
  })

  it('la mínima existe en 16 y en 32', () => {
    comprobarRejilla(SIMBOLO_MINIMO[16], 16, 16)
    comprobarRejilla(SIMBOLO_MINIMO[32], 32, 32)
  })

  it('el SVG es decorativo', () => {
    const { container } = render(<SimboloLogo />)
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('el viewBox contiene todo el dibujo y no recorta lo que toca el borde', () => {
    const { container } = render(<SimboloLogo />)
    const svg = container.querySelector('svg') as SVGElement
    expect(svg).toHaveAttribute('viewBox', `0 0 ${SIMBOLO_LOGO[0].length} ${SIMBOLO_LOGO.length}`)
    expect(marcaCss).toMatch(/\.simbolo-logo\s*\{[^}]*overflow:\s*visible/)
  })

  it('se dibuja en celdas de px enteros: el alto es filas por la celda de la marca', () => {
    const { container } = render(<SimboloLogo />)
    const svg = container.querySelector('svg') as SVGElement
    expect(svg.style.getPropertyValue('--simbolo-filas')).toBe(String(SIMBOLO_LOGO.length))
    expect(marcaCss).toMatch(
      /\.simbolo-logo\s*\{[^}]*block-size:\s*calc\(var\(--simbolo-filas\)\s*\*\s*var\(--marca-celda\)\)/,
    )
    expect(escalaTokens).toMatch(/--marca-celda:\s*1px/)
    expect(escalaTokens).toMatch(
      /@media \(min-width: 48rem\)\s*\{\s*:root\s*\{[^}]*--marca-celda:\s*2px/,
    )
    expect(marcaCss).toMatch(/\.co-marca\s*\{[^}]*--marca-celda:\s*2px/)
  })
})

describe('símbolo del logo: dibujo', () => {
  // El color de un token de la paleta, tal como está escrito en tokens.css
  const valorDeToken = (nombre: string) =>
    new RegExp(String.raw`${nombre}:\s*(#[0-9a-f]{6})`, 'i').exec(`${tokensCss}
${follajeCss}`)?.[1] ?? ''
  // El favicon no sigue el tema: usa tonos medios que se leen sobre pestañas claras y oscuras
  const TOKEN_DE_LETRA_EN_FAVICON: Record<string, string> = {
    K: '--follaje-medio',
    E: '--follaje-hoja',
    S: '--follaje-sombra',
    L: '--follaje-luz',
    Q: '--corteza',
    R: '--corteza-luz',
    Y: '--upeu-amarillo',
    Z: '--upeu-azul',
  }

  // En la mitad de arriba el borde izquierdo de la copa solo se aleja hacia afuera y el derecho
  // también: una copa llena y redonda, sin muescas ni escalones al revés.
  it.each([16, 32] as const)(
    'la copa de la mínima de %i crece pareja hasta su parte más ancha',
    (lado) => {
      const filas = SIMBOLO_MINIMO[lado].slice(0, lado / 2).filter((fila) => /[KELS]/.test(fila))
      const bordes = filas.map((fila) => ({
        izquierdo: fila.search(/[KELS]/),
        derecho: fila.length - 1 - [...fila].reverse().findIndex((letra) => 'KELS'.includes(letra)),
      }))
      const ancho = (borde: { izquierdo: number; derecho: number }) =>
        borde.derecho - borde.izquierdo
      const masAncha = bordes.indexOf(bordes.reduce((a, b) => (ancho(b) > ancho(a) ? b : a)))
      for (let fila = 1; fila <= masAncha; fila++) {
        expect(bordes[fila].izquierdo, `izquierdo, fila ${fila}`).toBeLessThanOrEqual(
          bordes[fila - 1].izquierdo,
        )
        expect(bordes[fila].derecho, `derecho, fila ${fila}`).toBeGreaterThanOrEqual(
          bordes[fila - 1].derecho,
        )
      }
      // Y arriba no es una barra: la primera fila es más angosta que la más ancha
      expect(ancho(bordes[0])).toBeLessThan(ancho(bordes[masAncha]))
    },
  )

  it('las baldosas del símbolo no se empastan: hay una columna vacía entre ellas', () => {
    const filaDeBaldosas = SIMBOLO_LOGO.find((fila) => /[SK]{3,}\.+[SK]{3,}/.test(fila))
    expect(filaDeBaldosas).toBeDefined()
  })

  it('favicon.svg es la mínima de 32 celda por celda', () => {
    expect(faviconSvg).toContain('viewBox="0 0 32 32"')
    const celdasPorColor = (color: string) =>
      [...faviconSvg.matchAll(new RegExp(`fill="${color}" d="([^"]*)"`, 'g'))]
        .flatMap(([, trazo]) => [...trazo.matchAll(/h(\d+)v1/g)])
        .reduce((suma, [, ancho]) => suma + Number(ancho), 0)
    const celdasDeLetra = (letras: string) =>
      SIMBOLO_MINIMO[32]
        .join('')
        .split('')
        .filter((letra) => letras.includes(letra)).length
    // Cada letra del favicon va con el hex de su token (un solo tono por letra, sin tema)
    for (const [letra, token] of Object.entries(TOKEN_DE_LETRA_EN_FAVICON)) {
      expect(celdasPorColor(valorDeToken(token)), `letra ${letra}`).toBe(celdasDeLetra(letra))
    }
    // Ni rastro de la paleta del GIF en la insignia o el árbol
    for (const vieja of ['--copa-carmin', '--copa-magenta-oscuro', '--copa-magenta']) {
      expect(faviconSvg).not.toContain(valorDeToken(vieja))
    }
  })
})

describe('co-marca', () => {
  it('lleva el wordmark y el logo oficial de la UPeU en sus dos versiones, tal cual', () => {
    const { container } = render(<CoMarca />)
    expect(container).toHaveTextContent(TEXTOS_MARCA.censo)
    expect(container).toHaveTextContent(TEXTOS_MARCA.arboreo)
    const logos = screen.getAllByAltText(TEXTOS_MARCA.upeu)
    expect(logos).toHaveLength(2)
    // Solo se muestra uno por tema: el CSS esconde el otro
    expect(marcaCss).toMatch(
      /:root\[data-tema='claro'\] \.logo-upeu__imagen--oscuro\s*\{\s*display:\s*none/,
    )
  })

  it('va en el mismo orden que la cabecera: primero la UPeU y luego el Censo Arbóreo', () => {
    const { container } = render(<CoMarca />)
    const primeraUpeu = screen.getAllByAltText(TEXTOS_MARCA.upeu)[0]
    const wordmark = container.querySelector('.wordmark')
    expect(wordmark).not.toBeNull()
    expect(
      primeraUpeu.compareDocumentPosition(wordmark as Element) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('el logo de la UPeU no se deforma ni se recolorea', () => {
    const bloque = marcaCss.slice(marcaCss.indexOf('.logo-upeu__imagen {'))
    const regla = bloque.slice(0, bloque.indexOf('}'))
    expect(regla).toMatch(/inline-size:\s*auto/)
    expect(regla).not.toMatch(/filter|object-fit|transform|opacity/)
  })
})

describe('wordmark', () => {
  it('«CENSO» va en Bricolage 700 con mayúsculas espaciadas y «Arbóreo» en Bricolage 800', () => {
    expect(marcaCss).toMatch(/\.wordmark__censo\s*\{[^}]*font-weight:\s*700/)
    expect(marcaCss).toMatch(/\.wordmark__censo\s*\{[^}]*text-transform:\s*uppercase/)
    expect(marcaCss).toMatch(/\.wordmark__censo\s*\{[^}]*letter-spacing:/)
    expect(marcaCss).toMatch(/\.wordmark__arboreo\s*\{[^}]*font-weight:\s*800/)
    // Sin la fuente pixel
    expect(marcaCss).not.toMatch(/silkscreen/i)
  })
})

describe('co-marca en pantallas angostas', () => {
  it('el separador vertical se esconde cuando la UPeU baja de renglón', () => {
    expect(marcaCss).toMatch(
      /@media \(width < 40rem\)\s*\{[^}]*\.co-marca__separador\s*\{\s*display:\s*none/,
    )
  })
})
