import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { NOMBRE_PRODUCTO, RUTAS, TEXTOS_ARMAZON, TEXTOS_MARCA } from '@/config/constantes'
import marcaCss from '@/compartido/marca/marca.estilos.css?raw'
import escalaTokens from '@/styles/escala.tokens.css?raw'
import tokensCss from '@/styles/tokens.css?raw'
import estilosCss from '../estilos.css?raw'
import { Cabecera } from './Cabecera'

function verCabecera(ruta: string) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Cabecera />
    </MemoryRouter>,
  )
}

describe('Cabecera', () => {
  it('la marca enlaza a Inicio y no es un h1', () => {
    verCabecera(RUTAS.mapa)
    const marca = screen.getByRole('link', { name: NOMBRE_PRODUCTO })
    expect(marca).toHaveAttribute('href', RUTAS.inicio)
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
  })

  it('el enlace de la marca es el logo completo: el símbolo de las baldosas y el wordmark', () => {
    const { container } = verCabecera(RUTAS.inicio)
    const marca = screen.getByRole('link', { name: NOMBRE_PRODUCTO })
    expect(marca).toHaveTextContent(TEXTOS_MARCA.censo)
    expect(marca).toHaveTextContent(TEXTOS_MARCA.arboreo)
    expect(marca.querySelector('.simbolo-logo')).not.toBeNull()
    expect(container.querySelectorAll('.simbolo-logo')).toHaveLength(1)
  })

  it('el logo mide 32 px de referencia en el celular y 40 px desde 48rem', () => {
    expect(escalaTokens).toMatch(/--marca-cabecera-alto:\s*2rem/)
    expect(escalaTokens).toMatch(
      /@media \(min-width: 48rem\)\s*\{\s*:root\s*\{[^}]*--marca-cabecera-alto:\s*2\.5rem/,
    )
  })

  it('la UPeU mide 32 px de alto, con su resguardo en la co-marca', () => {
    expect(escalaTokens).toMatch(/--upeu-alto:\s*2rem/)
    expect(marcaCss).toMatch(/\.logo-upeu__imagen\s*\{[^}]*block-size:\s*var\(--upeu-alto\)/)
    expect(marcaCss).toMatch(
      /\.co-marca__resguardo\s*\{[^}]*padding:\s*calc\(var\(--upeu-alto\) \/ 2\)/,
    )
  })

  it('el logo de la UPeU va primero, luego el separador y luego el logo del censo', () => {
    const { container } = verCabecera(RUTAS.inicio)
    const identidad = container.querySelector('.armazon-cabecera__identidad') as HTMLElement
    const hijos = [...identidad.children].map((hijo) => hijo.className)
    expect(hijos).toEqual(['logo-marca__upeu', 'logo-marca__separador', 'armazon-cabecera__marca'])
    // El orden visual es el del documento (nada lo reordena con CSS) y el lector lo lee igual
    expect(marcaCss).not.toMatch(/\.logo-marca[^{]*\{[^}]*\border:/)
    expect(identidad.querySelector('.logo-marca__upeu img')).not.toBeNull()
    expect(identidad.querySelector('.logo-marca__separador')?.getAttribute('aria-hidden')).toBe(
      'true',
    )
  })

  it('el espaciado es simétrico: el mismo aire a cada lado del separador, de media altura de la UPeU', () => {
    expect(marcaCss).toMatch(/\.logo-marca\s*\{[^}]*gap:\s*calc\(var\(--upeu-alto\) \/ 2\)/)
    // La UPeU ya no lleva relleno propio: el aire entre los dos logos sale solo del gap
    expect(marcaCss).not.toMatch(/\.logo-marca__upeu\s*\{[^}]*padding/)
    // El separador usa un token que cambia con el tema, así se ve en oscuro y en claro
    expect(marcaCss).toMatch(
      /\.logo-marca__separador,\s*\.co-marca__separador\s*\{[^}]*var\(--color-texto-tenue\)/,
    )
  })

  it('en escritorio y en móvil la UPeU cambia de versión con el tema: azul sobre claro, blanca sobre oscuro', () => {
    expect(marcaCss).toMatch(
      /:root\[data-tema='claro'\] \.logo-upeu__imagen--claro\s*\{\s*display:\s*block/,
    )
    expect(marcaCss).toMatch(
      /:root\[data-tema='claro'\] \.logo-upeu__imagen--oscuro\s*\{\s*display:\s*none/,
    )
  })

  it('el logo de la UPeU va fuera del enlace de la marca y en sus dos versiones, tal cual', () => {
    verCabecera(RUTAS.inicio)
    const marca = screen.getByRole('link', { name: NOMBRE_PRODUCTO })
    expect(within(marca).queryByAltText(TEXTOS_MARCA.upeu)).not.toBeInTheDocument()
    expect(screen.getAllByAltText(TEXTOS_MARCA.upeu)).toHaveLength(2)
  })

  it('el logo entra una vez con transform y opacity, y el hover es sutil y protegido', () => {
    const inicio = estilosCss.indexOf('@keyframes armazon-marca-entra')
    expect(inicio).toBeGreaterThanOrEqual(0)
    // El bloque llega hasta la llave que cierra los dos cuadros (from y to)
    const cuadros = estilosCss.slice(inicio).split('}\n}')[0]
    const propiedades = [...cuadros.matchAll(/([a-z-]+):/g)].map(([, nombre]) => nombre)
    expect(new Set(propiedades)).toEqual(new Set(['opacity', 'transform']))
    expect(estilosCss).toMatch(
      /\.armazon-cabecera__marca\s+\.logo-nuestro\s*\{[^}]*animation:\s*armazon-marca-entra\s+var\(--duracion-entrada\)\s+var\(--curva-salida\)/,
    )
    expect(estilosCss).toMatch(
      /@media \(hover: hover\) and \(pointer: fine\)\s*\{[^@]*\.armazon-cabecera__marca:hover \.logo-nuestro\s*\{[^}]*transform:\s*translateX/,
    )
  })

  it('la navegación trae Inicio y Mapa como enlaces reales', () => {
    verCabecera(RUTAS.inicio)
    const navegacion = screen.getByRole('navigation', { name: TEXTOS_ARMAZON.navegacionPrincipal })
    expect(within(navegacion).getByRole('link', { name: TEXTOS_ARMAZON.inicio })).toHaveAttribute(
      'href',
      RUTAS.inicio,
    )
    expect(within(navegacion).getByRole('link', { name: TEXTOS_ARMAZON.mapa })).toHaveAttribute(
      'href',
      RUTAS.mapa,
    )
  })

  it('en Inicio solo Inicio lleva aria-current', () => {
    verCabecera(RUTAS.inicio)
    expect(screen.getByRole('link', { name: TEXTOS_ARMAZON.inicio })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByRole('link', { name: TEXTOS_ARMAZON.mapa })).not.toHaveAttribute(
      'aria-current',
    )
  })

  it('en el mapa solo Mapa lleva aria-current, también con consulta', () => {
    verCabecera(`${RUTAS.mapa}?sector=1&arbol=S01-0001`)
    expect(screen.getByRole('link', { name: TEXTOS_ARMAZON.mapa })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByRole('link', { name: TEXTOS_ARMAZON.inicio })).not.toHaveAttribute(
      'aria-current',
    )
  })

  it('trae el interruptor de tema', () => {
    verCabecera(RUTAS.inicio)
    expect(screen.getByRole('button', { name: /tema/i })).toBeInTheDocument()
  })

  it('la navegación trae los 5 enlaces: Inicio, Mapa, Especies, Cifras y Colaboradores, en ese orden', () => {
    verCabecera(RUTAS.inicio)
    const navegacion = screen.getByRole('navigation', { name: TEXTOS_ARMAZON.navegacionPrincipal })
    const enlaces = within(navegacion).getAllByRole('link')
    expect(enlaces.map((enlace) => enlace.textContent)).toEqual([
      TEXTOS_ARMAZON.inicio,
      TEXTOS_ARMAZON.mapa,
      TEXTOS_ARMAZON.especies,
      TEXTOS_ARMAZON.cifras,
      TEXTOS_ARMAZON.colaboradores,
    ])
    expect(enlaces.map((enlace) => enlace.getAttribute('href'))).toEqual([
      RUTAS.inicio,
      RUTAS.mapa,
      RUTAS.especies,
      RUTAS.cifras,
      RUTAS.colaboradores,
    ])
  })

  it.each([
    [RUTAS.especies, TEXTOS_ARMAZON.especies],
    [RUTAS.cifras, TEXTOS_ARMAZON.cifras],
  ])('en «%s» solo «%s» lleva aria-current', (ruta, nombre) => {
    verCabecera(ruta)
    const activos = screen
      .getAllByRole('link')
      .filter((enlace) => enlace.getAttribute('aria-current') === 'page')
    expect(activos.map((enlace) => enlace.textContent)).toEqual([nombre])
  })

  it('el botón «Menú» arranca cerrado y controla la navegación', () => {
    verCabecera(RUTAS.inicio)
    const boton = screen.getByRole('button', { name: TEXTOS_ARMAZON.menu })
    const navegacion = screen.getByRole('navigation', { name: TEXTOS_ARMAZON.navegacionPrincipal })
    expect(boton).toHaveAttribute('aria-expanded', 'false')
    expect(boton).toHaveAttribute('aria-controls', navegacion.id)
    expect(navegacion.id).not.toBe('')
    expect(boton).toHaveClass('boton')
  })

  it('«Menú» abre y cierra la lista con aria-expanded', () => {
    verCabecera(RUTAS.inicio)
    const boton = screen.getByRole('button', { name: TEXTOS_ARMAZON.menu })
    const navegacion = screen.getByRole('navigation', { name: TEXTOS_ARMAZON.navegacionPrincipal })
    fireEvent.click(boton)
    expect(boton).toHaveAttribute('aria-expanded', 'true')
    expect(navegacion).toHaveAttribute('data-abierto', 'true')
    fireEvent.click(boton)
    expect(boton).toHaveAttribute('aria-expanded', 'false')
    expect(navegacion).toHaveAttribute('data-abierto', 'false')
  })

  it('Esc cierra el menú y devuelve el foco al botón', () => {
    verCabecera(RUTAS.inicio)
    const boton = screen.getByRole('button', { name: TEXTOS_ARMAZON.menu })
    fireEvent.click(boton)
    fireEvent.keyDown(screen.getByRole('link', { name: TEXTOS_ARMAZON.mapa }), { key: 'Escape' })
    expect(boton).toHaveAttribute('aria-expanded', 'false')
    expect(boton).toHaveFocus()
  })

  it('elegir un enlace cierra el menú', () => {
    verCabecera(RUTAS.inicio)
    const boton = screen.getByRole('button', { name: TEXTOS_ARMAZON.menu })
    fireEvent.click(boton)
    fireEvent.click(screen.getByRole('link', { name: TEXTOS_ARMAZON.cifras }))
    expect(boton).toHaveAttribute('aria-expanded', 'false')
  })
})

describe('Cabecera: orden de tabulación', () => {
  it('sigue al orden visual: marca, «Menú», enlaces y tema', () => {
    const { container } = verCabecera(RUTAS.inicio)
    const enfocables = [...container.querySelectorAll('a[href], button')].map(
      (nodo) => nodo.getAttribute('aria-label') ?? nodo.textContent,
    )
    expect(enfocables.slice(0, 3)).toEqual([
      NOMBRE_PRODUCTO,
      TEXTOS_ARMAZON.menu,
      TEXTOS_ARMAZON.inicio,
    ])
    expect(enfocables[enfocables.length - 1]).toMatch(/tema/i)
    expect(enfocables).toHaveLength(8)
  })

  it('en escritorio ningún «order» de CSS cambia ese orden', () => {
    const fueraDelCelular = estilosCss.split('@media (width < 48rem)')[0]
    expect(fueraDelCelular).not.toMatch(/(?<![\w-])order:/)
  })

  it('la UPeU no recibe foco y su texto alternativo nombra a la universidad', () => {
    const { container } = verCabecera(RUTAS.inicio)
    const upeu = container.querySelector('.logo-marca__upeu') as HTMLElement
    expect(upeu.querySelector('a, button, [tabindex]')).toBeNull()
    for (const imagen of upeu.querySelectorAll('img')) {
      expect(imagen).toHaveAttribute('alt', TEXTOS_MARCA.upeu)
    }
  })
})

describe('Cabecera: tipografía de los enlaces', () => {
  const regla = /\.armazon-cabecera__enlace\s*\{([^}]*)\}/.exec(estilosCss)?.[1] ?? ''
  const tamano = /--texto-sm:\s*([\d.]+)rem/.exec(escalaTokens)?.[1]

  it('los enlaces (en línea y en el menú móvil) heredan la fuente del sitio', () => {
    expect(regla).not.toBe('')
    expect(regla).not.toMatch(/font-family/)
    expect(estilosCss).not.toMatch(/\.armazon-cabecera[^{]*\{[^}]*font-family:\s*(?!inherit)/)
    expect(estilosCss).not.toMatch(/serif/)
  })

  it('miden al menos 0.875rem, resuelto desde el token', () => {
    expect(regla).toMatch(/font-size:\s*var\(--(texto-sm|texto-md|texto-cuerpo|texto-base)\)/)
    expect(Number(tamano)).toBeGreaterThanOrEqual(0.875)
  })

  it('en el menú móvil los enlaces suben a 1rem', () => {
    expect(estilosCss).toMatch(
      /@media \(width < 48rem\)[\s\S]*\.armazon-cabecera__enlace\s*\{[^}]*font-size:\s*var\(--texto-md\)/,
    )
  })

  it('el objetivo táctil de cada enlace es de 44 px', () => {
    expect(regla).toMatch(/min-block-size:\s*var\(--tamano-control\)/)
  })
})

describe('Cabecera: estilos', () => {
  it('el menú empuja el contenido: la navegación no se posiciona fuera del flujo', () => {
    expect(estilosCss).not.toMatch(/position:\s*(absolute|fixed|sticky)/)
    expect(estilosCss).toMatch(/\.armazon-cabecera__nav\s*\{[^}]*flex-basis:\s*100%/)
    expect(estilosCss).toMatch(
      /\.armazon-cabecera__nav\[data-abierto='false'\]\s*\{[^}]*display:\s*none/,
    )
  })

  it('la navegación va en línea desde 48rem y el botón «Menú» se oculta', () => {
    expect(estilosCss).toMatch(/@media \(width >= 48rem\)/)
    expect(estilosCss).toMatch(/\.armazon-cabecera__menu\s*\{[^}]*display:\s*none/)
  })

  it('la UPeU se ve en todos los anchos; bajo 32rem los logos van en su propia fila', () => {
    expect(marcaCss).not.toMatch(/\.logo-marca__upeu[^{]*\{\s*display:\s*none/)
    expect(estilosCss).toMatch(
      /@media \(width < 32rem\)\s*\{[\s\S]*\.armazon-cabecera__identidad\s*\{[^}]*flex-basis:\s*100%/,
    )
    // Más baja en el celular, para que quepan los dos hasta en 320 px
    expect(escalaTokens).toMatch(
      /@media \(width < 32rem\)\s*\{\s*:root\s*\{[^}]*--upeu-alto:\s*1\.75rem/,
    )
    // La hoja del mapa descuenta las dos filas
    expect(tokensCss).toMatch(/@media \(width < 32rem\)\s*\{\s*:root\s*\{[^}]*--alto-cabecera:/)
    expect(estilosCss).not.toMatch(/text-overflow:\s*ellipsis/)
    expect(estilosCss).toMatch(
      /\.armazon-cabecera\s*\{[^}]*min-block-size:\s*var\(--alto-cabecera\)/,
    )
  })

  it('la cabecera queda por encima de la hoja del mapa, opaca y sin sombra de color', () => {
    expect(estilosCss).toMatch(/\.armazon-cabecera\s*\{[^}]*position:\s*relative/)
    expect(estilosCss).toMatch(/\.armazon-cabecera\s*\{[^}]*z-index:\s*var\(--capa-cabecera\)/)
    expect(estilosCss).toMatch(/\.armazon-cabecera\s*\{[^}]*background:\s*var\(--color-fondo\)/)
    expect(estilosCss).not.toMatch(/box-shadow/)
  })

  it('la píldora se queda en los enlaces de navegación', () => {
    expect(estilosCss).toMatch(/\.armazon-cabecera__enlace\s*\{[^}]*var\(--radio-pildora\)/)
    expect(estilosCss.match(/--radio-pildora/g)).toHaveLength(1)
  })

  it('el hover está protegido y la ruta activa pesa 600 sobre la tarjeta', () => {
    expect(estilosCss).toContain('@media (hover: hover) and (pointer: fine)')
    expect(estilosCss).toMatch(
      /\[aria-current='page'\]\s*\{[^}]*background:\s*var\(--color-tarjeta\)/,
    )
    expect(estilosCss).toMatch(/\[aria-current='page'\]\s*\{[^}]*font-weight:\s*600/)
  })
})
