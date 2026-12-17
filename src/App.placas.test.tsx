// La ficha de `/arbol/<código>` (a donde llevan los QR) y el generador, que solo existe activado.
import { render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { RUTAS, TEXTOS_CARTILLA } from '@/config/constantes'
import { TEXTOS_PLACAS } from '@/config/placas'

// El entorno se lee al cargar los módulos: cada caso vuelve a importar la aplicación
async function abrir(url: string) {
  vi.resetModules()
  const { default: App } = await import('./App')
  window.history.replaceState(null, '', url)
  render(<App aleatorioEntrada={() => 0.9999} />)
}

beforeEach(() => {
  vi.stubEnv('VITE_API_URL', 'http://api.prueba.invalid/v1')
  vi.stubEnv('VITE_USAR_MOCKS', 'true')
  vi.stubEnv('VITE_URL_SITIO', 'https://censo.prueba.invalid')
  vi.stubEnv('VITE_PLACAS_ACTIVAS', 'false')
})

afterEach(() => {
  vi.unstubAllEnvs()
  window.history.replaceState(null, '', '/')
})

describe('App: fichas y placas', () => {
  it('«/arbol/<código>» abre la ficha del árbol en el mapa', async () => {
    await abrir('/arbol/S01-A001')
    await waitFor(() => expect(window.location.pathname).toBe(RUTAS.mapa), { timeout: 8000 })
    expect(window.location.search).toBe('?sector=1&arbol=S01-A001')
  })

  it('un código que no existe lo dice', async () => {
    await abrir('/arbol/S01-Z999')
    expect(
      await screen.findByText(`${TEXTOS_CARTILLA.noEncontrado} S01-Z999`, {}, { timeout: 8000 }),
    ).toBeVisible()
  })

  it('en el sitio público no existe el generador', async () => {
    await abrir(RUTAS.placas)
    expect(screen.queryByRole('heading', { name: TEXTOS_PLACAS.titulo })).not.toBeInTheDocument()
  })

  it('activado, llegando desde el panel con su sesión, abre el generador sin login', async () => {
    vi.stubEnv('VITE_PLACAS_ACTIVAS', 'true')
    const vence = new Date(Date.now() + 60 * 60 * 1000).toISOString()
    const sesion = new URLSearchParams({ token: 't', expira_en: vence, usuario: 'admin-de-prueba' })
    await abrir(`${RUTAS.placas}#${sesion}`)
    expect(
      await screen.findByText(`${TEXTOS_PLACAS.sesionDe} admin-de-prueba`, {}, { timeout: 8000 }),
    ).toBeVisible()
    expect(screen.queryByRole('link', { name: TEXTOS_PLACAS.irAlPanel })).not.toBeInTheDocument()
    expect(window.location.hash).toBe('')
    sessionStorage.clear()
  })

  it('activado, el generador está en su ruta', async () => {
    vi.stubEnv('VITE_PLACAS_ACTIVAS', 'true')
    await abrir(RUTAS.placas)
    expect(
      await screen.findByRole('heading', { name: TEXTOS_PLACAS.titulo }, { timeout: 8000 }),
    ).toBeVisible()
  })
})
