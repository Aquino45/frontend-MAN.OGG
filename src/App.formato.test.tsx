// Con /conteos fallando, con campos faltantes o vacío, ninguna página queda en blanco
import { configure, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { invalidarCacheCampus } from '@/compartido/cacheCampus'
import { RUTAS, TEXTOS_CIFRAS, TEXTOS_ESTADOS, TEXTOS_EXPLORAR } from '@/config/constantes'
import { arbolesMockPorSector, sectoresMock } from '@/mocks'
import App from './App'

configure({ asyncUtilTimeout: 8000 })

function simularBack(estadoConteos: number, conteos: unknown) {
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) => {
      if (url.endsWith('/conteos'))
        return Promise.resolve(new Response(JSON.stringify(conteos), { status: estadoConteos }))
      const sector = /sectores\/(\d+)\/arboles$/.exec(url)
      const cuerpo = sector
        ? (arbolesMockPorSector[Number(sector[1])] ?? { features: [] })
        : sectoresMock
      return Promise.resolve(new Response(JSON.stringify(cuerpo)))
    }),
  )
}

function abrir(url: string) {
  window.history.replaceState(null, '', url)
  render(<App aleatorioEntrada={() => 0} aleatorioEasterEgg={() => 0.5} />)
}

const CASOS = [
  ['responde con error', 500, { detail: 'x' }],
  ['trae campos faltantes', 200, { filas: [{}] }],
  ['no trae «filas»', 200, {}],
  ['trae la lista vacía', 200, { filas: [] }],
] as const

describe.each(CASOS)('si /conteos %s', (_nombre, estado, cuerpo) => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', 'http://api.prueba.invalid/v1')
    vi.stubEnv('VITE_USAR_MOCKS', 'false')
    invalidarCacheCampus()
    simularBack(estado, cuerpo)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    invalidarCacheCampus()
    window.history.replaceState(null, '', '/')
  })

  it.each([RUTAS.inicio, RUTAS.mapa, RUTAS.especies, RUTAS.cifras])(
    '%s se dibuja, sin caer en el límite de error',
    async (ruta) => {
      abrir(ruta)
      const principal = screen.getByRole('main')
      expect(await within(principal).findAllByRole('heading')).not.toHaveLength(0)
      expect(screen.queryByText(TEXTOS_ESTADOS.errorDePagina)).toBeNull()
    },
  )

  // La lista vacía no es un error
  const esError = !(estado === 200 && 'filas' in cuerpo && cuerpo.filas.length === 0)

  it.runIf(esError)('Cifras muestra su estado de error', async () => {
    abrir(RUTAS.cifras)
    expect(await screen.findByText(TEXTOS_CIFRAS.error)).toBeInTheDocument()
  })

  it.runIf(esError)('Especies muestra su estado de error', async () => {
    abrir(RUTAS.especies)
    expect(await screen.findByText(TEXTOS_EXPLORAR.error)).toBeInTheDocument()
  })
})
