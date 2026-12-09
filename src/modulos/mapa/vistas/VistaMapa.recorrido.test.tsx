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

  it('entra al sector 1, lista sus árboles y abre su cartilla; Esc la cierra y luego el sector', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    expect(window.location.search).toBe('?sector=1')

    expect(await screen.findByRole('heading', { name: 'Sector 1' })).toBeInTheDocument()
    expect(await screen.findAllByRole('listitem')).toHaveLength(4)
    // Los 4 árboles también son puntos del mapa
    expect(screen.getByRole('button', { name: /^S01-A012, Huarango$/ })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /^S01-A012, Huarango$/ }))
    expect(window.location.search).toBe('?sector=1&arbol=S01-A012')
    const titulo = await screen.findByRole('heading', { name: 'Huarango' })
    await waitFor(() => expect(titulo).toHaveFocus())
    expect(screen.getByRole('region', { name: TEXTOS_CARTILLA.historia })).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'Escape' })
    await waitFor(() => expect(window.location.search).toBe('?sector=1'))
    expect(await screen.findAllByRole('listitem')).toHaveLength(4)

    fireEvent.keyDown(window, { key: 'Escape' })
    await waitFor(() => expect(window.location.search).toBe(''))
    expect(screen.queryByRole('heading', { name: 'Sector 1' })).not.toBeInTheDocument()
  })

  it('«Volver a los sectores» y «← Lista del sector» deshacen cada paso', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    const lista = await screen.findByRole('list')
    fireEvent.click(within(lista).getByRole('button', { name: /S01-A001/ }))
    await screen.findByRole('heading', { name: 'Molle' })

    fireEvent.click(screen.getByRole('button', { name: TEXTOS_CARTILLA.volverALista }))
    await waitFor(() => expect(window.location.search).toBe('?sector=1'))

    fireEvent.click(screen.getByRole('button', { name: new RegExp(TEXTOS_PANEL.volverASectores) }))
    await waitFor(() => expect(window.location.search).toBe(''))
  })

  it('al cerrar la cartilla el foco vuelve a la fila desde donde se abrió', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    const lista = await screen.findByRole('list')
    const fila = within(lista).getByRole('button', { name: /S01-A012/ })
    fila.focus()
    fireEvent.click(fila)
    await screen.findByRole('heading', { name: 'Huarango' })

    fireEvent.keyDown(window, { key: 'Escape' })
    await waitFor(() => {
      const filaNueva = within(screen.getByRole('list')).getByRole('button', { name: /S01-A012/ })
      expect(filaNueva).toHaveFocus()
    })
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

  it('el panel tiene nombre accesible: el sector con la lista y el código con la cartilla', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    expect(await screen.findByRole('complementary', { name: /Sector 1/ })).toBeInTheDocument()
    fireEvent.click(await screen.findByRole('button', { name: /^S01-A012, Huarango$/ }))
    expect(await screen.findByRole('complementary', { name: 'S01-A012' })).toBeInTheDocument()
  })

  it('el panel es el mismo elemento al abrir la cartilla y al cerrarla con Esc (no repite su entrada)', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    const panel = await screen.findByRole('complementary', { name: /Sector 1/ })

    fireEvent.click(await screen.findByRole('button', { name: /^S01-A012, Huarango$/ }))
    await screen.findByRole('heading', { name: 'Huarango' })
    expect(screen.getByRole('complementary', { name: 'S01-A012' })).toBe(panel)

    fireEvent.keyDown(window, { key: 'Escape' })
    await waitFor(() => expect(window.location.search).toBe('?sector=1'))
    expect(await screen.findByRole('complementary', { name: /Sector 1/ })).toBe(panel)

    fireEvent.click(screen.getAllByRole('button', { name: /^Sector 2,/ })[0])
    expect(await screen.findByRole('complementary', { name: /Sector 2/ })).toBe(panel)
  })

  it('ni la fila del panel ni la cartilla traen el motivo del destacado de la API', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    const lista = await screen.findByRole('list')
    expect(lista).not.toHaveTextContent('Copa más amplia del sector')
    fireEvent.click(within(lista).getByRole('button', { name: /S01-A012/ }))
    await screen.findByRole('heading', { name: 'Huarango' })
    expect(screen.queryByText(/Copa más amplia del sector/)).toBeNull()
  })

  it('abrir un árbol resalta todos los árboles de su especie, y sigue así al volver a la lista', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    const lista = await screen.findByRole('list')
    expect(document.querySelectorAll('.punto-arbol--especie')).toHaveLength(0)

    fireEvent.click(within(lista).getByRole('button', { name: /S01-A012/ }))
    await screen.findByRole('heading', { name: 'Huarango' })
    expect(window.location.search).toBe('?sector=1&arbol=S01-A012')
    expect(
      [...document.querySelectorAll('.punto-arbol--especie')].map((e) =>
        e.getAttribute('data-codigo'),
      ),
    ).toEqual(['S01-A012'])

    fireEvent.keyDown(window, { key: 'Escape' })
    await waitFor(() => expect(window.location.search).toBe('?sector=1'))
    expect(await screen.findByRole('button', { name: 'Huarango (1)' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(document.querySelectorAll('.punto-arbol--especie')).toHaveLength(1)
  })

  it('abrir un árbol desde el mapa también resalta su especie', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    fireEvent.click(await screen.findByRole('button', { name: 'S01-A001, Molle' }))
    await screen.findByRole('heading', { name: 'Molle' })
    expect(
      [...document.querySelectorAll('.punto-arbol--especie')].map((e) =>
        e.getAttribute('data-codigo'),
      ),
    ).toEqual(['S01-A001'])
  })

  it('un enlace directo a un árbol deja resaltada su especie', async () => {
    irA('/?sector=1&arbol=S01-A002')
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    await screen.findByRole('heading', { name: 'Palma real' })
    await waitFor(() =>
      expect(
        [...document.querySelectorAll('.punto-arbol--especie')].map((e) =>
          e.getAttribute('data-codigo'),
        ),
      ).toEqual(['S01-A002']),
    )
  })

  it('elegir una especie en la lista pone estrella a sus árboles en el mapa y no toca la URL', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    await screen.findByRole('group', { name: TEXTOS_ESPECIE.grupo })
    expect(document.querySelectorAll('.punto-arbol--especie')).toHaveLength(0)

    fireEvent.click(screen.getByRole('button', { name: 'Huarango (1)' }))
    expect(screen.getByRole('button', { name: 'Huarango (1)' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    const estrellas = document.querySelectorAll('.punto-arbol--especie')
    expect([...estrellas].map((e) => e.getAttribute('data-codigo'))).toEqual(['S01-A012'])
    expect(
      screen.getByRole('button', { name: 'S01-A012, Huarango. Especie seleccionada' }),
    ).toBeInTheDocument()
    expect(screen.getByText(TEXTOS_ESPECIE.leyenda)).toBeInTheDocument()
    expect(window.location.search).toBe('?sector=1')

    fireEvent.click(screen.getByRole('button', { name: 'Molle (1)' }))
    expect(
      [...document.querySelectorAll('.punto-arbol--especie')].map((e) =>
        e.getAttribute('data-codigo'),
      ),
    ).toEqual(['S01-A001'])

    fireEvent.click(screen.getByRole('button', { name: 'Molle (1)' }))
    expect(document.querySelectorAll('.punto-arbol--especie')).toHaveLength(0)
    expect(screen.queryByText(TEXTOS_ESPECIE.leyenda)).not.toBeInTheDocument()
  })

  it('la especie elegida se olvida al cambiar de sector y al volver', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    fireEvent.click(await screen.findByRole('button', { name: 'Huarango (1)' }))
    expect(document.querySelectorAll('.punto-arbol--especie')).toHaveLength(1)

    fireEvent.click(screen.getByRole('button', { name: new RegExp(TEXTOS_PANEL.volverASectores) }))
    await waitFor(() => expect(window.location.search).toBe(''))
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    const huarango = await screen.findByRole('button', { name: 'Huarango (1)' })
    expect(huarango).toHaveAttribute('aria-pressed', 'false')
    expect(document.querySelectorAll('.punto-arbol--especie')).toHaveLength(0)
  })

  it('la especie elegida sigue al abrir un árbol y volver a la lista', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    fireEvent.click(await screen.findByRole('button', { name: 'Huarango (1)' }))
    fireEvent.click(
      screen.getByRole('button', { name: 'S01-A012, Huarango. Especie seleccionada' }),
    )
    await screen.findByRole('heading', { name: 'Huarango' })
    fireEvent.keyDown(window, { key: 'Escape' })
    await waitFor(() => expect(window.location.search).toBe('?sector=1'))
    expect(await screen.findByRole('button', { name: 'Huarango (1)' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('una URL con sector y árbol lleva directo a la cartilla', async () => {
    irA('/?sector=1&arbol=S01-A001')
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    expect(await screen.findByRole('heading', { name: 'Molle' })).toBeInTheDocument()
    expect(screen.getByText(/1 ejemplar · /)).toBeInTheDocument()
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
