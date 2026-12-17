// Recorrido completo con los mocks: mapa → sector → árbol, con el estado en la URL.
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TEXTOS_CARTILLA, TEXTOS_ESPECIE, TEXTOS_PANEL } from '@/config/constantes'
import { VistaMapa } from './VistaMapa'

const SIEMPRE_CERO = () => 0

function irA(url: string) {
  window.history.replaceState(null, '', url)
}

describe('VistaMapa: recorrido sector → árbol', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', 'http://api.prueba.invalid/v1')
    vi.stubEnv('VITE_USAR_MOCKS', 'true')
    irA('/')
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    irA('/')
  })

  const tarjeta = (nombre: string) =>
    screen.findByRole('button', { name: new RegExp(`^${nombre}`) })
  const estrellas = () =>
    [...document.querySelectorAll('.punto-arbol--especie')].map((e) =>
      e.getAttribute('data-codigo'),
    )

  it('entra al sector 1 y lista una tarjeta por especie, sin códigos de árbol', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    expect(window.location.search).toBe('?sector=1')
    expect(await screen.findByRole('heading', { name: 'Sector 1' })).toBeInTheDocument()
    const lista = await screen.findByRole('list', { name: TEXTOS_ESPECIE.grupo })
    expect(
      within(lista)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual([
      expect.stringContaining('Huarango'),
      expect.stringContaining('Molle'),
      expect.stringContaining('Palma real'),
    ])
    expect(lista.textContent).not.toMatch(/S01-A\d+/)
    // Los 4 árboles siguen siendo puntos del mapa
    expect(screen.getByRole('button', { name: /^S01-A012, Huarango$/ })).toBeInTheDocument()
  })

  it('elegir una tarjeta abre la cartilla con su árbol representativo; Esc la cierra y luego el sector', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    fireEvent.click(await tarjeta('Huarango'))
    // El código solo va en la URL
    expect(window.location.search).toBe('?sector=1&arbol=S01-A012')
    const titulo = await screen.findByRole('heading', { name: 'Huarango' })
    await waitFor(() => expect(titulo).toHaveFocus())
    expect(screen.getByRole('region', { name: TEXTOS_CARTILLA.historia })).toBeInTheDocument()
    expect(screen.queryByText('S01-A012')).toBeNull()

    fireEvent.keyDown(window, { key: 'Escape' })
    await waitFor(() => expect(window.location.search).toBe('?sector=1'))
    const lista = await screen.findByRole('list', { name: TEXTOS_ESPECIE.grupo })
    expect(within(lista).getAllByRole('listitem')).toHaveLength(3)

    fireEvent.keyDown(window, { key: 'Escape' })
    await waitFor(() => expect(window.location.search).toBe(''))
    expect(screen.queryByRole('heading', { name: 'Sector 1' })).not.toBeInTheDocument()
  })

  it('el panel es el mismo elemento al abrir la cartilla y al cerrarla con Esc (no repite su entrada)', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    const panel = await screen.findByRole('complementary', { name: /Sector 1/ })

    fireEvent.click(await tarjeta('Huarango'))
    await screen.findByRole('heading', { name: 'Huarango' })
    expect(screen.getByRole('complementary', { name: 'S01-A012' })).toBe(panel)

    fireEvent.keyDown(window, { key: 'Escape' })
    await waitFor(() => expect(window.location.search).toBe('?sector=1'))
    expect(await screen.findByRole('complementary', { name: /Sector 1/ })).toBe(panel)

    fireEvent.click(screen.getAllByRole('button', { name: /^Sector 2,/ })[0])
    expect(await screen.findByRole('complementary', { name: /Sector 2/ })).toBe(panel)
  })

  it('ni la tarjeta del panel ni la cartilla traen el motivo del destacado de la API', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    const lista = await screen.findByRole('list', { name: TEXTOS_ESPECIE.grupo })
    expect(lista).not.toHaveTextContent('Copa más amplia del sector')
    fireEvent.click(within(lista).getByRole('button', { name: /^Huarango/ }))
    await screen.findByRole('heading', { name: 'Huarango' })
    expect(screen.queryByText(/Copa más amplia del sector/)).toBeNull()
  })

  it('elegir una tarjeta resalta con estrella todos los árboles de su especie, y sigue así al volver a la lista', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    await tarjeta('Huarango')
    expect(estrellas()).toHaveLength(0)

    fireEvent.click(await tarjeta('Huarango'))
    await screen.findByRole('heading', { name: 'Huarango' })
    expect(estrellas()).toEqual(['S01-A012'])
    expect(screen.getByText(TEXTOS_ESPECIE.leyenda)).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'Escape' })
    await waitFor(() => expect(window.location.search).toBe('?sector=1'))
    expect(await tarjeta('Huarango')).toHaveAttribute('aria-pressed', 'true')
    expect(estrellas()).toEqual(['S01-A012'])
  })

  it('elegir otra tarjeta mueve el resaltado y volver a elegir la misma lo quita sin abrir la cartilla', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    fireEvent.click(await tarjeta('Huarango'))
    await screen.findByRole('heading', { name: 'Huarango' })
    fireEvent.click(screen.getByRole('button', { name: TEXTOS_CARTILLA.volverALista }))

    fireEvent.click(await tarjeta('Molle'))
    await screen.findByRole('heading', { name: 'Molle' })
    expect(estrellas()).toEqual(['S01-A001'])
    fireEvent.click(screen.getByRole('button', { name: TEXTOS_CARTILLA.volverALista }))
    expect(await tarjeta('Molle')).toHaveAttribute('aria-pressed', 'true')
    expect(await tarjeta('Huarango')).toHaveAttribute('aria-pressed', 'false')

    // La misma otra vez: se quita el resaltado y la cartilla no se abre
    fireEvent.click(await tarjeta('Molle'))
    expect(estrellas()).toHaveLength(0)
    expect(screen.queryByText(TEXTOS_ESPECIE.leyenda)).not.toBeInTheDocument()
    expect(window.location.search).toBe('?sector=1')
    expect(await tarjeta('Molle')).toHaveAttribute('aria-pressed', 'false')
  })

  it('abrir un árbol desde el mapa también resalta su especie', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    fireEvent.click(await screen.findByRole('button', { name: 'S01-A001, Molle' }))
    await screen.findByRole('heading', { name: 'Molle' })
    expect(estrellas()).toEqual(['S01-A001'])
  })

  it('un enlace directo a un árbol deja resaltada su especie', async () => {
    irA('/?sector=1&arbol=S01-A002')
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    await screen.findByRole('heading', { name: 'Palma real' })
    await waitFor(() => expect(estrellas()).toEqual(['S01-A002']))
  })

  it('la especie elegida se olvida al cambiar de sector y al volver', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    fireEvent.click(await tarjeta('Huarango'))
    await screen.findByRole('heading', { name: 'Huarango' })
    fireEvent.click(screen.getByRole('button', { name: TEXTOS_CARTILLA.volverALista }))
    expect(estrellas()).toHaveLength(1)

    fireEvent.click(
      await screen.findByRole('button', { name: new RegExp(TEXTOS_PANEL.volverASectores) }),
    )
    await waitFor(() => expect(window.location.search).toBe(''))
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    expect(await tarjeta('Huarango')).toHaveAttribute('aria-pressed', 'false')
    expect(estrellas()).toHaveLength(0)
  })

  it('«Volver a los sectores» y «← Lista del sector» deshacen cada paso', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    fireEvent.click(await tarjeta('Molle'))
    await screen.findByRole('heading', { name: 'Molle' })

    fireEvent.click(screen.getByRole('button', { name: TEXTOS_CARTILLA.volverALista }))
    await waitFor(() => expect(window.location.search).toBe('?sector=1'))

    fireEvent.click(screen.getByRole('button', { name: new RegExp(TEXTOS_PANEL.volverASectores) }))
    await waitFor(() => expect(window.location.search).toBe(''))
  })

  it('al cerrar la cartilla el foco vuelve a la tarjeta desde donde se abrió', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    const original = await tarjeta('Huarango')
    original.focus()
    fireEvent.click(original)
    await screen.findByRole('heading', { name: 'Huarango' })

    fireEvent.keyDown(window, { key: 'Escape' })
    await waitFor(async () => expect(await tarjeta('Huarango')).toHaveFocus())
  })

  it('al cerrar la cartilla el foco vuelve al punto desde donde se abrió', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    const punto = await screen.findByRole('button', { name: 'S01-A001, Molle' })
    punto.focus()
    fireEvent.click(punto)
    await screen.findByRole('heading', { name: 'Molle' })

    fireEvent.keyDown(window, { key: 'Escape' })
    await waitFor(() =>
      // Tras abrir el árbol su especie queda resaltada: el nombre del punto lleva ese aviso al final
      expect(screen.getByRole('button', { name: /^S01-A001, Molle/ })).toHaveFocus(),
    )
  })

  it('al tocar un árbol concreto la cartilla muestra su código por ubicación bajo el nombre científico', async () => {
    const { container } = render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    fireEvent.click(await screen.findByRole('button', { name: 'S01-A001, Molle' }))
    await screen.findByRole('heading', { name: 'Molle' })
    expect(container.querySelector('.encabezado-arbol__codigo')).toHaveTextContent('S01-A001')
  })

  it('el panel tiene nombre accesible: el sector con la lista y el código con la cartilla', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    expect(await screen.findByRole('complementary', { name: /Sector 1/ })).toBeInTheDocument()
    fireEvent.click(await tarjeta('Huarango'))
    expect(await screen.findByRole('complementary', { name: 'S01-A012' })).toBeInTheDocument()
  })

  it('una URL con sector y árbol lleva directo a la cartilla', async () => {
    irA('/?sector=1&arbol=S01-A001')
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    expect(await screen.findByRole('heading', { name: 'Molle' })).toBeInTheDocument()
    expect(screen.getByText(/5 árboles \(2 muertos\) · /)).toBeInTheDocument()
  })

  it('un código que no existe en el campus dice «No encontramos el árbol» y se puede volver', async () => {
    irA('/?sector=1&arbol=S01-A099')
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    expect(await screen.findByRole('alert')).toHaveTextContent(
      `${TEXTOS_CARTILLA.noEncontrado} S01-A099`,
    )
    fireEvent.click(screen.getByRole('button', { name: TEXTOS_CARTILLA.volverALista }))
    await waitFor(() => expect(window.location.search).toBe('?sector=1'))
  })

  it('los sectores 2 a 5 dicen «Aún sin árboles registrados»', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 2,/ }))
    expect(await screen.findByText(TEXTOS_PANEL.sinArboles)).toBeInTheDocument()
  })

  it('un sector que no existe en la URL se ignora y se ve el mapa', async () => {
    irA('/?sector=99')
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    expect(await screen.findAllByRole('button', { name: /^Sector \d/ })).toHaveLength(5)
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
  })
})
