import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CLAVE_SESION_ADMIN, TEXTOS_PLACAS } from '@/config/placas'
import { invalidarCacheCampus } from '@/compartido/cacheCampus'
import { arbolesParaPlacasMock, sectoresMock } from '@/mocks'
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
const UNA_HORA_MS = 60 * 60 * 1000

const sesionNueva = () => ({
  token: 'token-de-prueba',
  expira_en: new Date(Date.now() + UNA_HORA_MS).toISOString(),
  usuario: 'admin-de-prueba',
})
const guardarSesion = () =>
  sessionStorage.setItem(CLAVE_SESION_ADMIN, JSON.stringify(sesionNueva()))

const escribir = (etiqueta: string, value: string) =>
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value } })

const pedirLogin = () => screen.findByRole('button', { name: TEXTOS_PLACAS.entrar })

function entrar() {
  escribir(TEXTOS_PLACAS.usuario, 'admin-de-prueba')
  escribir(TEXTOS_PLACAS.clave, 'clave de prueba')
  fireEvent.click(screen.getByRole('button', { name: TEXTOS_PLACAS.entrar }))
}

// API falsa por ruta, para los casos en que importa lo que responde el back
function apiFalsa(respuestas: { login?: number; listado?: number; esAdmin?: boolean } = {}) {
  const { login = 200, listado = 200, esAdmin = true } = respuestas
  const json = (cuerpo: unknown, status = 200) => new Response(JSON.stringify(cuerpo), { status })
  const fetchFalso = vi.fn(async (url: string, peticion?: RequestInit) => {
    if (url.endsWith('/sectores')) return json(sectoresMock)
    if (url.includes('/admin/sectores/')) return json(arbolesParaPlacasMock, listado)
    if (peticion?.method === 'POST') return json(sesionNueva(), login)
    return json({ es_admin: esAdmin, usuario: esAdmin ? 'admin-de-prueba' : null })
  })
  vi.stubGlobal('fetch', fetchFalso)
  vi.stubEnv('VITE_USAR_MOCKS', 'false')
  return fetchFalso
}

async function abrirGenerador() {
  guardarSesion()
  render(<VistaPlacas urlSitio={URL_SITIO} />)
  await screen.findByRole('heading', { name: TEXTOS_PLACAS.individual })
}

beforeEach(() => {
  vi.stubEnv('VITE_API_URL', 'http://api.prueba.invalid/v1')
  vi.stubEnv('VITE_USAR_MOCKS', 'true')
  invalidarCacheCampus(['sectores'])
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.clearAllMocks()
  sessionStorage.clear()
})

describe('acceso', () => {
  it('sin sesión solo muestra el login', async () => {
    render(<VistaPlacas urlSitio={URL_SITIO} />)
    expect(await pedirLogin()).toBeVisible()
    expect(
      screen.queryByRole('heading', { name: TEXTOS_PLACAS.individual }),
    ).not.toBeInTheDocument()
  })

  it('al entrar guarda el token solo en sessionStorage y puede salir', async () => {
    apiFalsa()
    render(<VistaPlacas urlSitio={URL_SITIO} />)
    await pedirLogin()
    entrar()
    await screen.findByRole('heading', { name: TEXTOS_PLACAS.individual })
    expect(sessionStorage.getItem(CLAVE_SESION_ADMIN)).toContain('token-de-prueba')
    expect(sessionStorage.getItem(CLAVE_SESION_ADMIN)).not.toContain('clave de prueba')
    expect(JSON.stringify(localStorage)).not.toContain('token-de-prueba')

    fireEvent.click(screen.getByRole('button', { name: TEXTOS_PLACAS.salir }))
    expect(await pedirLogin()).toBeVisible()
    expect(sessionStorage.getItem(CLAVE_SESION_ADMIN)).toBeNull()
  })

  it.each([
    [401, TEXTOS_PLACAS.credencialesIncorrectas],
    [403, TEXTOS_PLACAS.sinAcceso],
    [429, TEXTOS_PLACAS.demasiadosIntentos],
    [500, TEXTOS_PLACAS.errorDeAcceso],
  ])('un %s al entrar lo explica y no abre sesión', async (estado, mensaje) => {
    apiFalsa({ login: estado })
    render(<VistaPlacas urlSitio={URL_SITIO} />)
    await pedirLogin()
    entrar()
    expect(await screen.findByRole('alert')).toHaveTextContent(mensaje)
    expect(sessionStorage.getItem(CLAVE_SESION_ADMIN)).toBeNull()
  })

  it.each([401, 403])('un %s en el listado cierra la sesión', async (estado) => {
    apiFalsa({ listado: estado })
    guardarSesion()
    render(<VistaPlacas urlSitio={URL_SITIO} />)
    expect(await screen.findByRole('alert')).toHaveTextContent(TEXTOS_PLACAS.sesionRechazada)
    expect(await pedirLogin()).toBeVisible()
    expect(sessionStorage.getItem(CLAVE_SESION_ADMIN)).toBeNull()
  })

  it('una sesión guardada que el back ya no reconoce se cierra', async () => {
    apiFalsa({ esAdmin: false })
    guardarSesion()
    render(<VistaPlacas urlSitio={URL_SITIO} />)
    expect(await screen.findByRole('alert')).toHaveTextContent(TEXTOS_PLACAS.sesionRechazada)
  })

  it('se cierra sola al vencer el token', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    await abrirGenerador()
    await act(() => vi.advanceTimersByTimeAsync(UNA_HORA_MS))
    expect(screen.getByRole('alert')).toHaveTextContent(TEXTOS_PLACAS.sesionVencida)
    expect(sessionStorage.getItem(CLAVE_SESION_ADMIN)).toBeNull()
  })

  it('al volver a la pestaña con el token vencido se cierra', async () => {
    await abrirGenerador()
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + UNA_HORA_MS)
    act(() => void document.dispatchEvent(new Event('visibilitychange')))
    expect(screen.getByRole('alert')).toHaveTextContent(TEXTOS_PLACAS.sesionVencida)
    vi.restoreAllMocks()
  })
})

describe('placa individual', () => {
  it('lista también los en revisión y sin ubicar, deja editar y baja el PNG', async () => {
    await abrirGenerador()
    await screen.findByRole('option', { name: /S01-A004 · Tara \(en revisión, sin ubicar\)/ })
    escribir(TEXTOS_PLACAS.buscar, 'huar')
    expect(screen.queryByRole('option', { name: /S01-A001/ })).not.toBeInTheDocument()

    escribir(TEXTOS_PLACAS.lista, 'S01-A012')
    expect(screen.getByLabelText(TEXTOS_PLACAS.codigo)).toHaveValue('S01-A012')
    expect(screen.getByLabelText(TEXTOS_PLACAS.nombre)).toHaveValue('Huarango')
    expect(screen.getByText(`${TEXTOS_PLACAS.enlaceQr} ${URL_SITIO}/arbol/S01-A012`)).toBeVisible()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()

    escribir(TEXTOS_PLACAS.nombre, 'Huarango viejo')
    const editada = { codigo: 'S01-A012', nombre: 'Huarango viejo' }
    await waitFor(() => expect(vi.mocked(pintarPlaca).mock.lastCall?.[1]).toEqual(editada))

    fireEvent.click(screen.getByRole('button', { name: TEXTOS_PLACAS.descargarPng }))
    await waitFor(() =>
      expect(descargar).toHaveBeenCalledWith(expect.any(Blob), 'Placa-S01-A012.png'),
    )
  })

  // Si el navegador marca sola la primera opción, al pulsarla no avisa ningún cambio
  it('no deja marcado un árbol sin elegir, ni al buscar', async () => {
    await abrirGenerador()
    const lista = await screen.findByLabelText(TEXTOS_PLACAS.lista)
    expect(lista).toHaveValue('')
    escribir(TEXTOS_PLACAS.buscar, 'huar')
    expect(lista).toHaveValue('')
  })

  it('avisa del 404 solo en los que están en revisión', async () => {
    await abrirGenerador()
    escribir(TEXTOS_PLACAS.codigo, 'S01-A004')
    expect(screen.getByRole('alert')).toHaveTextContent(TEXTOS_PLACAS.codigoEnRevision)
    expect(screen.getByText(TEXTOS_PLACAS.codigoSinUbicar)).toBeVisible()

    escribir(TEXTOS_PLACAS.codigo, 'S01-A016')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByText(TEXTOS_PLACAS.codigoSinUbicar)).toBeVisible()
  })

  it('avisa si el código escrito no está en el listado', async () => {
    await abrirGenerador()
    escribir(TEXTOS_PLACAS.codigo, 'S09-999')
    expect(screen.getByRole('alert')).toHaveTextContent(TEXTOS_PLACAS.codigoFueraDelListado)
  })
})

describe('placas en bloque', () => {
  it('genera las del listado, avisa faltantes, revisión y ubicación, y baja el .zip', async () => {
    await abrirGenerador()
    escribir(TEXTOS_PLACAS.desde, 'A001')
    escribir(TEXTOS_PLACAS.hasta, 'A004')
    expect(screen.getByText(`${TEXTOS_PLACAS.placasPorGenerar} 3`)).toBeVisible()
    expect(screen.getByText(`${TEXTOS_PLACAS.faltantes} S01-A003`)).toBeVisible()
    expect(screen.getByText(`${TEXTOS_PLACAS.enRevision} S01-A004`)).toBeVisible()
    expect(screen.getByText(`${TEXTOS_PLACAS.sinUbicar} S01-A004`)).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: TEXTOS_PLACAS.generarZip }))
    expect(await screen.findByText(TEXTOS_PLACAS.listo)).toBeVisible()
    expect(vi.mocked(placaPng).mock.calls.map(([placa]) => placa.codigo)).toEqual([
      'S01-A001',
      'S01-A002',
      'S01-A004',
    ])
    expect(descargar).toHaveBeenCalledWith(expect.any(Blob), 'Placas-S01-A001_S01-A004.zip')
  })

  it('mientras genera muestra el progreso y no deja cambiar de sector', async () => {
    let soltar: (png: Blob) => void = () => {}
    vi.mocked(placaPng).mockImplementationOnce(
      () => new Promise<Blob>((resolver) => (soltar = resolver)),
    )
    await abrirGenerador()
    escribir(TEXTOS_PLACAS.desde, 'A001')
    escribir(TEXTOS_PLACAS.hasta, 'A002')
    fireEvent.click(screen.getByRole('button', { name: TEXTOS_PLACAS.generarZip }))

    expect(screen.getByRole('progressbar')).toHaveAttribute('max', '2')
    expect(screen.getByLabelText(TEXTOS_PLACAS.sector)).toBeDisabled()
    soltar(new Blob(['png']))
    expect(await screen.findByText(TEXTOS_PLACAS.listo)).toBeVisible()
    await waitFor(() => expect(screen.getByLabelText(TEXTOS_PLACAS.sector)).toBeEnabled())
  })

  it('no deja generar un rango sin árboles', async () => {
    await abrirGenerador()
    escribir(TEXTOS_PLACAS.desde, 'A500')
    escribir(TEXTOS_PLACAS.hasta, 'A501')
    expect(screen.getByRole('button', { name: TEXTOS_PLACAS.generarZip })).toBeDisabled()
  })

  it('un sector sin árboles lo dice', async () => {
    await abrirGenerador()
    escribir(TEXTOS_PLACAS.sector, '2')
    expect(await screen.findByText(TEXTOS_PLACAS.sectorSinArboles)).toBeVisible()
  })
})

it('sin VITE_URL_SITIO no deja armar placas y lo dice', () => {
  render(<VistaPlacas urlSitio={null} />)
  expect(screen.getByRole('alert')).toHaveTextContent(TEXTOS_PLACAS.faltaUrlSitio)
})
