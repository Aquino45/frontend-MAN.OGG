import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { invalidarCacheCampus } from '@/compartido/cacheCampus'
import { TEXTOS_CARTILLA, TEXTOS_CONTEOS, TEXTOS_ESTADOS } from '@/config/constantes'
import { arbolCompletoMock, arbolesSector1Mock } from '@/mocks'
import { VistaCartilla } from './VistaCartilla'

const HUARANGO = arbolesSector1Mock.features.find((a) => a.properties.codigo === 'S01-A012')!

describe('VistaCartilla (por especie)', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', 'http://api.prueba.invalid/v1')
    vi.stubEnv('VITE_USAR_MOCKS', 'true')
    invalidarCacheCampus()
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    invalidarCacheCampus()
  })

  it('muestra «cargando» y luego la cartilla de la especie, con el foco en el título', async () => {
    render(<VistaCartilla codigo="S01-A012" onVolver={() => {}} />)
    expect(screen.getByRole('status')).toHaveTextContent(TEXTOS_CARTILLA.cargando)
    const titulo = await screen.findByRole('heading', { name: 'Huarango' })
    await waitFor(() => expect(titulo).toHaveFocus())
    expect(screen.getByText('Prosopis pallida')).toBeInTheDocument()
  })

  it('los conteos de la especie salen de /conteos (el mock): «N árboles (N muertos)»', async () => {
    render(<VistaCartilla codigo="S01-A012" onVolver={() => {}} />)
    await screen.findByRole('heading', { name: 'Huarango' })
    const lineas = await screen.findByRole('list', { name: TEXTOS_CONTEOS.grupo })
    expect(
      within(lineas)
        .getAllByRole('listitem')
        .map((linea) => linea.textContent),
    ).toEqual(['5 árboles (3 muertos)'])
    expect(screen.getByText(/^5 árboles \(3 muertos\) · /)).toBeInTheDocument()
  })

  it('las alturas salen de los árboles de la API, no del código', async () => {
    render(<VistaCartilla codigo="S01-A012" onVolver={() => {}} />)
    await screen.findByRole('heading', { name: 'Huarango' })
    const bloque = screen.getByRole('region', { name: TEXTOS_CARTILLA.altura })
    const altura = `${HUARANGO.properties.altura_total_m?.toFixed(1)} m`
    expect(within(bloque).getAllByText(altura)).toHaveLength(3)
  })

  it('el CO₂ total sale de los árboles y no se marca como simulado', async () => {
    render(<VistaCartilla codigo="S01-A012" onVolver={() => {}} />)
    await screen.findByRole('heading', { name: 'Huarango' })
    const bloque = screen.getByRole('region', { name: TEXTOS_CARTILLA.co2Almacenado })
    expect(bloque).not.toHaveTextContent(/simulad/i)
    expect(bloque).toHaveTextContent(/75\s?185/)
  })

  it('la historia y los datos curiosos de la ficha de la API aparecen, y no quedan provisionales', async () => {
    render(<VistaCartilla codigo="S01-A012" onVolver={() => {}} />)
    await screen.findByRole('heading', { name: 'Huarango' })
    const ficha = arbolCompletoMock.ficha_especie
    expect(ficha?.historia).toBeTruthy()
    expect(ficha?.datos_curiosos.length).toBeGreaterThan(1)
    const historia = screen.getByRole('region', { name: TEXTOS_CARTILLA.historia })
    expect(historia).toHaveTextContent(ficha?.historia ?? '')
    expect(historia).not.toHaveTextContent(TEXTOS_CARTILLA.pendienteDeRedactar)
    const curiosos = screen.getByRole('region', { name: TEXTOS_CARTILLA.datosCuriosos })
    const items = within(within(curiosos).getByRole('list')).getAllByRole('listitem')
    expect(items.map((item) => item.textContent)).toEqual(ficha?.datos_curiosos)
    const fuentes = screen.getByRole('region', { name: TEXTOS_CARTILLA.fuentes })
    expect(within(fuentes).getAllByRole('link').length).toBeGreaterThanOrEqual(2)
    expect(screen.getAllByRole('region', { name: TEXTOS_CARTILLA.fuentes })).toHaveLength(1)
  })

  it('abierta desde una especie no trae nada del árbol: ni código, ni motivo de destacado, ni «Sobre este árbol»', async () => {
    const { container } = render(<VistaCartilla codigo="S01-A012" onVolver={() => {}} />)
    await screen.findByRole('heading', { name: 'Huarango' })
    expect(container).not.toHaveTextContent('S01-A012')
    expect(container).not.toHaveTextContent(arbolCompletoMock.motivo_destacado ?? 'no hay motivo')
    expect(screen.queryByText('Sobre este árbol')).toBeNull()
    expect(screen.queryByText('Destacado')).toBeNull()
  })

  it('abierta desde un árbol concreto muestra su código por ubicación', async () => {
    const { container } = render(
      <VistaCartilla codigo="S01-A012" onVolver={() => {}} mostrarCodigo />,
    )
    await screen.findByRole('heading', { name: 'Huarango' })
    expect(container.querySelector('.encabezado-arbol__codigo')).toHaveTextContent('S01-A012')
  })

  it('un árbol sin detalle en la API sigue mostrando su especie, con textos provisionales', async () => {
    render(<VistaCartilla codigo="S01-A002" onVolver={() => {}} />)
    expect(await screen.findByRole('heading', { name: 'Palma real' })).toBeInTheDocument()
    const curioso = screen.getByRole('region', { name: TEXTOS_CARTILLA.datosCuriosos })
    expect(curioso).toHaveTextContent(TEXTOS_CARTILLA.pendienteDeRedactar)
  })

  it('un árbol que no existe dice «No encontramos el árbol» y deja volver', async () => {
    const alVolver = vi.fn()
    render(<VistaCartilla codigo="S01-A099" onVolver={alVolver} />)
    expect(await screen.findByText(`${TEXTOS_CARTILLA.noEncontrado} S01-A099`)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: TEXTOS_CARTILLA.volverALista }))
    expect(alVolver).toHaveBeenCalledOnce()
  })

  it('mientras carga muestra el esqueleto compartido con la forma de la cartilla', () => {
    const { container } = render(<VistaCartilla codigo="S01-A012" onVolver={() => {}} />)
    expect(container.querySelector('.estado-carga--tarjeta')).not.toBeNull()
  })

  it('un error de la API muestra el aviso y «Reintentar» vuelve a pedir', async () => {
    vi.stubEnv('VITE_USAR_MOCKS', 'false')
    const pedir = vi.fn().mockImplementation(async () => new Response('{}', { status: 503 }))
    vi.stubGlobal('fetch', pedir)
    render(<VistaCartilla codigo="S01-A012" onVolver={() => {}} />)
    expect(await screen.findByRole('alert')).toHaveTextContent(TEXTOS_CARTILLA.error)
    const reintentar = screen.getByRole('button', { name: TEXTOS_ESTADOS.reintentar })
    expect(reintentar).toHaveClass('boton--secundario')
    const antes = pedir.mock.calls.length
    fireEvent.click(reintentar)
    await waitFor(() => expect(pedir.mock.calls.length).toBeGreaterThan(antes))
  })
})
