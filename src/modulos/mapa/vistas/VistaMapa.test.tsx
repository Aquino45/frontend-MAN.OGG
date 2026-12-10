import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { invalidarCacheCampus } from '@/compartido/cacheCampus'
import { ErrorApi, obtenerSectores } from '@/api/cliente'
import { FRASES_CARGA, MAPA_CARGA, TEXTOS_ESTADOS, TEXTOS_MAPA } from '@/config/constantes'
import { sectoresMock } from '@/mocks'
import { VistaMapa } from './VistaMapa'

vi.mock('@/api/cliente', async (importarOriginal) => ({
  ...(await importarOriginal<typeof import('@/api/cliente')>()),
  obtenerSectores: vi.fn(),
}))

const obtenerSectoresFalso = vi.mocked(obtenerSectores)
const SIEMPRE_CERO = () => 0

describe('VistaMapa', () => {
  beforeEach(() => {
    // El panel del sector pide sus árboles: con mocks y sin depender de un .env local
    vi.stubEnv('VITE_API_URL', 'http://api.prueba.invalid/v1')
    vi.stubEnv('VITE_USAR_MOCKS', 'true')
  })

  afterEach(() => {
    obtenerSectoresFalso.mockReset()
    invalidarCacheCampus()
    vi.unstubAllEnvs()
  })

  it('si la carga se demora muestra, a la vista, una frase de carga elegida por peso', () => {
    vi.useFakeTimers()
    obtenerSectoresFalso.mockReturnValue(new Promise(() => {}))
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    expect(screen.queryByRole('status')).toBeNull()
    act(() => vi.advanceTimersByTime(MAPA_CARGA.esperaMs))
    const estado = screen.getByRole('status')
    expect(estado).toHaveTextContent(FRASES_CARGA.contando)
    expect(estado).not.toHaveClass('solo-lectores')
    expect(estado.closest('section')).toHaveAttribute('aria-busy', 'true')
    vi.useRealTimers()
  })

  it('al seleccionar un sector muestra la franja con su nombre y su total', async () => {
    obtenerSectoresFalso.mockResolvedValue(sectoresMock)
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Sector 1, 8 árboles (4 muertos)' }))
    const franja = screen.getByRole('region', { name: 'Sector 1' })
    expect(franja).toHaveTextContent('8 árboles (4 muertos)')

    fireEvent.click(screen.getAllByRole('button', { name: /^Sector 2,/ })[0])
    // Un sector sin árboles: sus conteos en cero (de /conteos) y la lista vacía
    expect(screen.getByRole('region', { name: 'Sector 2' })).toHaveTextContent('0 árboles')
    expect(await screen.findByText(TEXTOS_MAPA.sinArboles)).toBeInTheDocument()
  })

  it('si falla muestra el error y Reintentar vuelve a pedir', async () => {
    obtenerSectoresFalso.mockRejectedValueOnce(new ErrorApi('/sectores', 503))
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    expect(await screen.findByRole('alert')).toHaveTextContent(TEXTOS_MAPA.errorSectores)

    obtenerSectoresFalso.mockResolvedValueOnce(sectoresMock)
    const reintentar = screen.getByRole('button', { name: TEXTOS_ESTADOS.reintentar })
    expect(reintentar).toHaveClass('boton--secundario')
    fireEvent.click(reintentar)
    await waitFor(() => expect(screen.getAllByRole('button', { name: /^Sector/ })).toHaveLength(5))
  })
})
