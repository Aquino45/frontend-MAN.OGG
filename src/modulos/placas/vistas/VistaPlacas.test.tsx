import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TEXTOS_PLACAS } from '@/config/placas'
import { invalidarCacheCampus } from '@/compartido/cacheCampus'
import { descargar } from '../lib/archivos'
import { pintarPlaca, placaPng } from '../lib/pintarPlaca'
import { VistaPlacas } from './VistaPlacas'

// El dibujo y la descarga se prueban aparte: aquí solo lo que la pantalla les pide
vi.mock('../lib/pintarPlaca', () => ({
  pintarPlaca: vi.fn(async () => {}),
  placaPng: vi.fn(async () => new Blob(['png'])),
}))
vi.mock('../lib/archivos', async (original) => ({
  ...(await original<typeof import('../lib/archivos')>()),
  descargar: vi.fn(),
}))
vi.mock('../hooks/useImagenBase', () => {
  const listo = { estado: 'listo', imagen: {} }
  return { useImagenBase: () => listo }
})

const URL_SITIO = 'https://censo.prueba.invalid'

async function abrir() {
  render(<VistaPlacas urlSitio={URL_SITIO} />)
  await screen.findByRole('heading', { name: TEXTOS_PLACAS.individual })
}

const escribir = (etiqueta: string, value: string) =>
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value } })

beforeEach(() => {
  vi.stubEnv('VITE_API_URL', 'http://api.prueba.invalid/v1')
  vi.stubEnv('VITE_USAR_MOCKS', 'true')
  invalidarCacheCampus(['sectores', 'arboles'])
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.clearAllMocks()
})

describe('placa individual', () => {
  it('filtra la lista, rellena código y nombre, deja editarlos y baja el PNG', async () => {
    await abrir()
    escribir(TEXTOS_PLACAS.buscar, 'huar')
    expect(screen.getByRole('option', { name: 'S01-A012 · Huarango' })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'S01-A001 · Molle' })).not.toBeInTheDocument()

    escribir(TEXTOS_PLACAS.lista, 'S01-A012')
    expect(screen.getByLabelText(TEXTOS_PLACAS.codigo)).toHaveValue('S01-A012')
    expect(screen.getByLabelText(TEXTOS_PLACAS.nombre)).toHaveValue('Huarango')
    expect(screen.getByText(`${TEXTOS_PLACAS.enlaceQr} ${URL_SITIO}/arbol/S01-A012`)).toBeVisible()

    escribir(TEXTOS_PLACAS.nombre, 'Huarango viejo')
    const editada = { codigo: 'S01-A012', nombre: 'Huarango viejo' }
    await waitFor(() => expect(vi.mocked(pintarPlaca).mock.lastCall?.[1]).toEqual(editada))

    fireEvent.click(screen.getByRole('button', { name: TEXTOS_PLACAS.descargarPng }))
    await waitFor(() =>
      expect(descargar).toHaveBeenCalledWith(expect.any(Blob), 'Placa-S01-A012.png'),
    )
  })

  it('avisa si el código escrito no tiene ficha', async () => {
    await abrir()
    escribir(TEXTOS_PLACAS.codigo, 'S09-999')
    expect(screen.getByRole('alert')).toHaveTextContent(TEXTOS_PLACAS.codigoSinFicha)
  })
})

describe('placas en bloque', () => {
  it('genera solo las que existen, avisa las que faltan y baja el .zip', async () => {
    await abrir()
    escribir(TEXTOS_PLACAS.desde, 'A001')
    escribir(TEXTOS_PLACAS.hasta, 'A003')
    expect(screen.getByText(`${TEXTOS_PLACAS.placasPorGenerar} 2`)).toBeVisible()
    expect(screen.getByText(`${TEXTOS_PLACAS.faltantes} S01-A003`)).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: TEXTOS_PLACAS.generarZip }))
    expect(await screen.findByText(TEXTOS_PLACAS.listo)).toBeVisible()
    expect(vi.mocked(placaPng).mock.calls.map(([placa]) => placa.codigo)).toEqual([
      'S01-A001',
      'S01-A002',
    ])
    expect(descargar).toHaveBeenCalledWith(expect.any(Blob), 'Placas-S01-A001_S01-A002.zip')
  })

  it('muestra la barra de progreso mientras genera', async () => {
    let soltar: (png: Blob) => void = () => {}
    vi.mocked(placaPng).mockImplementationOnce(
      () => new Promise<Blob>((resolver) => (soltar = resolver)),
    )
    await abrir()
    escribir(TEXTOS_PLACAS.desde, 'A001')
    escribir(TEXTOS_PLACAS.hasta, 'A002')
    fireEvent.click(screen.getByRole('button', { name: TEXTOS_PLACAS.generarZip }))

    expect(screen.getByRole('progressbar')).toHaveAttribute('max', '2')
    soltar(new Blob(['png']))
    expect(await screen.findByText(TEXTOS_PLACAS.listo)).toBeVisible()
  })

  it('no deja generar un rango sin árboles', async () => {
    await abrir()
    escribir(TEXTOS_PLACAS.desde, 'A500')
    escribir(TEXTOS_PLACAS.hasta, 'A501')
    expect(screen.getByRole('button', { name: TEXTOS_PLACAS.generarZip })).toBeDisabled()
  })
})

it('sin VITE_URL_SITIO no deja armar placas y lo dice', () => {
  render(<VistaPlacas urlSitio={null} />)
  expect(screen.getByRole('alert')).toHaveTextContent(TEXTOS_PLACAS.faltaUrlSitio)
})
