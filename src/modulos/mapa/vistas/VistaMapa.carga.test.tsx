import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ErrorApi, obtenerSectores, type SectorColeccion } from '@/api/cliente'
import { invalidarCacheCampus } from '@/compartido/cacheCampus'
import {
  CLAVE_SILUETA_MAPA,
  FRASES_CARGA,
  MAPA_CARGA,
  MAPA_ESQUELETO_RENGLONES_PANEL,
  PARAMETROS_URL,
  TEXTOS_MAPA,
} from '@/config/constantes'
import type { ConfigMapaReal } from '@/config/entorno'
import { TEXTOS_SATELITE, type EstadoMapaReal } from '@/config/satelite'
import { sectoresMock } from '@/mocks'
import { VistaMapa } from './VistaMapa'

vi.mock('@/api/cliente', async (importarOriginal) => ({
  ...(await importarOriginal<typeof import('@/api/cliente')>()),
  obtenerSectores: vi.fn(),
}))

// El mapa real se reemplaza por un testigo que deja avisar su estado a mano
vi.mock('../componentes/MapaReal', () => ({
  default: (props: { onCambioDeEstado?: (estado: EstadoMapaReal) => void }) => (
    <div data-testid="mapa-real">
      <button type="button" onClick={() => props.onCambioDeEstado?.('listo')}>
        el mapa cargó
      </button>
    </div>
  ),
}))

const obtenerSectoresFalso = vi.mocked(obtenerSectores)
const SIEMPRE_CERO = () => 0
const CONFIG: ConfigMapaReal = {
  clave: 'clave-falsa',
  urlsTeselas: {
    satelite: 'https://satelite.test/{z}/{y}/{x}',
    calles: 'https://calles.test/{z}/{y}/{x}',
  },
}

// Una petición que el test resuelve o rechaza cuando quiere
function peticionPendiente() {
  let resolver: (coleccion: SectorColeccion) => void = () => {}
  let rechazar: (error: Error) => void = () => {}
  const promesa = new Promise<SectorColeccion>((alResolver, alRechazar) => {
    resolver = alResolver
    rechazar = alRechazar
  })
  obtenerSectoresFalso.mockReturnValue(promesa)
  return { resolver, rechazar }
}

const avanzar = (milisegundos: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milisegundos)
  })
const esqueleto = () => document.querySelector('.esqueleto-mapa')

describe('VistaMapa: carga del mapa', () => {
  beforeEach(() => {
    // El panel del sector pide sus árboles: con mocks y sin depender de un .env local
    vi.stubEnv('VITE_API_URL', 'http://api.prueba.invalid/v1')
    vi.stubEnv('VITE_USAR_MOCKS', 'true')
    // Sin clave de Esri no hay satélite y el mapa abre en el ilustrado, aunque el .env local tenga clave
    vi.stubEnv('VITE_ESRI_CLAVE', '')
    vi.useFakeTimers()
    window.localStorage.clear()
    window.history.replaceState(null, '', '/mapa')
  })

  afterEach(() => {
    vi.useRealTimers()
    obtenerSectoresFalso.mockReset()
    invalidarCacheCampus()
    vi.unstubAllEnvs()
  })

  it('carga rápida: los datos llegan antes de la espera y el esqueleto nunca se ve', async () => {
    const { resolver } = peticionPendiente()
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    await avanzar(MAPA_CARGA.esperaMs - 50)
    expect(screen.queryByRole('status')).toBeNull()
    resolver(sectoresMock)
    await avanzar(0)
    expect(screen.getAllByRole('button', { name: /^Sector 1,/ })).not.toHaveLength(0)
    expect(esqueleto()).toBeNull()
  })

  it('carga lenta: esqueleto con la frase a la vista y los botones de vista deshabilitados', async () => {
    peticionPendiente()
    render(<VistaMapa aleatorio={SIEMPRE_CERO} configMapaReal={CONFIG} />)
    await avanzar(MAPA_CARGA.esperaMs)
    const estado = screen.getByRole('status')
    expect(estado).toHaveTextContent(FRASES_CARGA.contando)
    expect(estado).not.toHaveClass('solo-lectores')
    expect(estado.closest('section')).toHaveAttribute('aria-busy', 'true')
    for (const vista of ['ilustrado', 'calles', 'satelite'] as const) {
      expect(screen.getByRole('button', { name: TEXTOS_SATELITE[vista] })).toBeDisabled()
    }
  })

  it('carga lenta: el esqueleto dura su mínimo, se va con un fundido y deja el mapa', async () => {
    const { resolver } = peticionPendiente()
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    await avanzar(MAPA_CARGA.esperaMs + 50)
    resolver(sectoresMock)
    await avanzar(0)
    expect(esqueleto()).toHaveAttribute('data-fase', 'esqueleto')
    expect(screen.queryAllByRole('button', { name: /^Sector 1,/ })).toHaveLength(0)

    await avanzar(MAPA_CARGA.minimoMs - 50)
    expect(esqueleto()).toHaveAttribute('data-fase', 'saliendo')
    expect(screen.getAllByRole('button', { name: /^Sector 1,/ })).not.toHaveLength(0)
    expect(screen.getByRole('button', { name: TEXTOS_SATELITE.ilustrado })).toBeEnabled()

    await avanzar(MAPA_CARGA.fundidoMs)
    expect(esqueleto()).toBeNull()
  })

  it('error: tras el esqueleto aparece el aviso con Reintentar', async () => {
    const { rechazar } = peticionPendiente()
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    await avanzar(MAPA_CARGA.esperaMs)
    rechazar(new ErrorApi('/sectores', 503))
    await avanzar(0)
    expect(screen.queryByRole('alert')).toBeNull()
    await avanzar(MAPA_CARGA.minimoMs)
    expect(screen.getByRole('alert')).toHaveTextContent(TEXTOS_MAPA.errorSectores)
    await avanzar(MAPA_CARGA.fundidoMs)
    expect(esqueleto()).toBeNull()
  })

  it('error rápido: el aviso sale sin pasar por el esqueleto', async () => {
    const { rechazar } = peticionPendiente()
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    rechazar(new ErrorApi('/sectores', 503))
    await avanzar(0)
    expect(screen.getByRole('alert')).toHaveTextContent(TEXTOS_MAPA.errorSectores)
    expect(esqueleto()).toBeNull()
  })

  it('el panel tiene su esqueleto solo si la dirección ya trae un sector', async () => {
    peticionPendiente()
    const sinSector = render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    await avanzar(MAPA_CARGA.esperaMs)
    expect(document.querySelector('.esqueleto-panel')).toBeNull()
    sinSector.unmount()

    window.history.replaceState(null, '', `/mapa?${PARAMETROS_URL.sector}=1`)
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    await avanzar(MAPA_CARGA.esperaMs)
    expect(document.querySelectorAll('.esqueleto-panel__renglon')).toHaveLength(
      MAPA_ESQUELETO_RENGLONES_PANEL,
    )
  })

  it('recuerda la silueta de los sectores y la usa en la siguiente carga', async () => {
    const primera = peticionPendiente()
    const { unmount } = render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    await avanzar(MAPA_CARGA.esperaMs)
    expect(document.querySelector('.esqueleto-mapa__sector')).toBeNull()
    primera.resolver(sectoresMock)
    await avanzar(0)
    expect(window.localStorage.getItem(CLAVE_SILUETA_MAPA)).not.toBeNull()
    unmount()
    invalidarCacheCampus()

    peticionPendiente()
    render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    await avanzar(MAPA_CARGA.esperaMs)
    expect(document.querySelectorAll('.esqueleto-mapa__sector')).toHaveLength(
      sectoresMock.features.length,
    )
  })

  it('Calles y Satélite: el esqueleto con la silueta cubre el mapa hasta que avisa que cargó', async () => {
    obtenerSectoresFalso.mockResolvedValue(sectoresMock)
    render(<VistaMapa aleatorio={SIEMPRE_CERO} configMapaReal={CONFIG} />)
    await avanzar(0)
    fireEvent.click(screen.getByRole('button', { name: TEXTOS_SATELITE.satelite }))
    await avanzar(MAPA_CARGA.esperaMs)
    const estado = screen.getByRole('status')
    expect(estado).toHaveTextContent(TEXTOS_SATELITE.cargando.satelite)
    expect(document.querySelectorAll('.esqueleto-mapa__sector')).toHaveLength(
      sectoresMock.features.length,
    )
    // Los botones de vista siguen sirviendo: se puede volver al ilustrado sin esperar
    expect(screen.getByRole('button', { name: TEXTOS_SATELITE.ilustrado })).toBeEnabled()

    fireEvent.click(screen.getByRole('button', { name: 'el mapa cargó' }))
    await avanzar(MAPA_CARGA.minimoMs)
    expect(esqueleto()).toHaveAttribute('data-fase', 'saliendo')
    await avanzar(MAPA_CARGA.fundidoMs)
    expect(esqueleto()).toBeNull()
    expect(screen.getByTestId('mapa-real')).toBeInTheDocument()
  })

  it('Calles y Satélite: si el mapa carga antes de la espera, no hay esqueleto', async () => {
    obtenerSectoresFalso.mockResolvedValue(sectoresMock)
    render(<VistaMapa aleatorio={SIEMPRE_CERO} configMapaReal={CONFIG} />)
    await avanzar(0)
    fireEvent.click(screen.getByRole('button', { name: TEXTOS_SATELITE.calles }))
    await avanzar(MAPA_CARGA.esperaMs - 50)
    fireEvent.click(screen.getByRole('button', { name: 'el mapa cargó' }))
    await avanzar(MAPA_CARGA.esperaMs + MAPA_CARGA.minimoMs)
    expect(esqueleto()).toBeNull()
  })
})
