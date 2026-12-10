// Una vista que lanza al dibujarse no deja la página en blanco: la cabecera sigue y se puede salir
import { configure, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { RUTAS, TEXTOS_ESTADOS, TEXTOS_INICIO } from '@/config/constantes'
import App from './App'

// Inicio también usa este módulo (la franja de logos): solo se rompe la vista de Colaboradores
vi.mock('@/modulos/colaboradores', async (original) => ({
  ...(await original<typeof import('@/modulos/colaboradores')>()),
  VistaColaboradores: () => {
    throw new Error('fallo de prueba')
  },
}))

configure({ asyncUtilTimeout: 8000 })

describe('App: límite de error por ruta', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', 'http://api.prueba.invalid/v1')
    vi.stubEnv('VITE_USAR_MOCKS', 'true')
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
    window.history.replaceState(null, '', '/')
  })

  it('muestra el error en la ruta rota, conserva la cabecera y al ir a otra ruta se recupera', async () => {
    window.history.replaceState(null, '', RUTAS.colaboradores)
    render(<App aleatorioEntrada={() => 0} aleatorioEasterEgg={() => 0.5} />)
    const principal = screen.getByRole('main')
    expect(within(principal).getByRole('alert')).toHaveTextContent(TEXTOS_ESTADOS.errorDePagina)
    const cabecera = screen.getByRole('banner')
    fireEvent.click(within(cabecera).getByRole('link', { name: 'Inicio' }))
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: `${TEXTOS_INICIO.tituloPortada}${TEXTOS_INICIO.tituloPortadaAcento}`,
      }),
    ).toBeInTheDocument()
    expect(screen.queryByText(TEXTOS_ESTADOS.errorDePagina)).toBeNull()
  })
})
