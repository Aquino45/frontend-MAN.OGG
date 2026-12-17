// El panel del sector con los conteos de /conteos: especies sin árbol publicado y el caso de que /conteos falle.
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ErrorApi, obtenerConteos } from '@/api/cliente'
import { invalidarCacheCampus } from '@/compartido/cacheCampus'
import { TEXTOS_CONTEOS, TEXTOS_ESPECIE, TEXTOS_ESTADOS, TEXTOS_PANEL } from '@/config/constantes'
import { conteosMock } from '@/mocks'
import { VistaMapa } from './VistaMapa'

vi.mock('@/api/cliente', async (importarOriginal) => ({
  ...(await importarOriginal<typeof import('@/api/cliente')>()),
  obtenerConteos: vi.fn(),
}))

const obtenerConteosFalso = vi.mocked(obtenerConteos)
const SIEMPRE_CERO = () => 0

function irA(url: string) {
  window.history.replaceState(null, '', url)
}

describe('VistaMapa: conteos de /conteos', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', 'http://api.prueba.invalid/v1')
    vi.stubEnv('VITE_USAR_MOCKS', 'true')
    // Sin clave de Esri no hay satélite y el mapa abre en el ilustrado, aunque el .env local tenga clave
    vi.stubEnv('VITE_ESRI_CLAVE', '')
    invalidarCacheCampus()
    obtenerConteosFalso.mockResolvedValue(conteosMock)
    irA('/')
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    obtenerConteosFalso.mockReset()
    irA('/')
  })

  it('el panel del sector 1 muestra los totales de /conteos y los muertos por especie', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1,/ }))
    const lista = await screen.findByRole('list', { name: TEXTOS_ESPECIE.grupo })
    const lineas = screen.getByRole('list', { name: TEXTOS_CONTEOS.grupo })
    expect(
      within(lineas)
        .getAllByRole('listitem')
        .map((linea) => linea.textContent),
    ).toEqual(['8 árboles (4 muertos)', '1 en revisión'])
    const huarango = within(lista).getByText('Huarango').closest('li') as HTMLElement
    expect(huarango).toHaveTextContent('2 ejemplares (3 muertos)')
  })

  it('un sector con solo especies sin árbol publicado las lista sin botón, con «No identificado» al final', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 3,/ }))
    const lista = await screen.findByRole('list', { name: TEXTOS_ESPECIE.grupo })
    const tarjetas = within(lista).getAllByRole('listitem')
    expect(tarjetas.map((tarjeta) => tarjeta.textContent)).toEqual([
      expect.stringContaining('Molle'),
      expect.stringContaining('No identificado'),
    ])
    expect(within(lista).queryAllByRole('button')).toHaveLength(0)
    expect(tarjetas[1]).toHaveTextContent('0 ejemplares (4 muertos)')
  })

  it('si /conteos falla, el mapa sigue en pie: el panel dice el error y «Reintentar» solo pide los conteos', async () => {
    obtenerConteosFalso.mockRejectedValueOnce(new ErrorApi('/conteos', 503))
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1(,|$)/ }))
    expect(await screen.findByRole('alert')).toHaveTextContent(TEXTOS_CONTEOS.error)
    expect(screen.queryByRole('list', { name: TEXTOS_ESPECIE.grupo })).toBeNull()
    // Los sectores y los árboles del mapa siguen ahí
    expect(screen.getByRole('button', { name: /^S01-A012, Huarango$/ })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: TEXTOS_ESTADOS.reintentar }))
    expect(await screen.findByRole('list', { name: TEXTOS_ESPECIE.grupo })).toBeInTheDocument()
    expect(obtenerConteosFalso).toHaveBeenCalledTimes(2)
  })

  it('«Volver a los sectores» funciona aunque /conteos haya fallado', async () => {
    obtenerConteosFalso.mockRejectedValue(new ErrorApi('/conteos', 503))
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Sector 1(,|$)/ }))
    await screen.findByRole('alert')
    fireEvent.click(screen.getByRole('button', { name: new RegExp(TEXTOS_PANEL.volverASectores) }))
    expect(await screen.findByRole('button', { name: /^Sector 2,/ })).toBeInTheDocument()
  })

  it('los sectores del mapa dicen su total de /conteos: «N árboles (N muertos)» en el nombre accesible', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    expect(
      await screen.findByRole('button', { name: 'Sector 1, 8 árboles (4 muertos)' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /^Sector 3, 7 árboles \(5 muertos\)/ }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /118|ubicar/ })).toBeNull()
  })

  it('si /conteos falla, los sectores siguen ahí con solo su nombre (sin número engañoso) y se pueden abrir', async () => {
    obtenerConteosFalso.mockRejectedValue(new ErrorApi('/conteos', 503))
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    const sectores = await screen.findAllByRole('button', { name: /^Sector \d/ })
    await screen.findByRole('button', { name: /^Sector 1(,|$)/ })
    await waitFor(() => expect(obtenerConteosFalso).toHaveBeenCalled())
    for (const sector of sectores) {
      expect(sector.getAttribute('aria-label')).not.toMatch(/\d+ árbol|ubicar/)
    }
    fireEvent.click(screen.getByRole('button', { name: /^Sector 1(,|$)/ }))
    expect(await screen.findByRole('heading', { name: 'Sector 1' })).toBeInTheDocument()
  })
})
