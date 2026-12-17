// El mapa abre en Satélite y, si sus teselas no cargan, cae solo al ilustrado con un aviso.
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { obtenerSectores } from '@/api/cliente'
import { invalidarCacheCampus } from '@/compartido/cacheCampus'
import { PARAMETROS_URL } from '@/config/constantes'
import type { ConfigMapaReal } from '@/config/entorno'
import { SATELITE_PLAZO_FALLBACK_MS, TEXTOS_SATELITE, type EstadoMapaReal } from '@/config/satelite'
import { sectoresMock } from '@/mocks'
import { VistaMapa } from './VistaMapa'

vi.mock('@/api/cliente', async (importarOriginal) => ({
  ...(await importarOriginal<typeof import('@/api/cliente')>()),
  obtenerSectores: vi.fn(),
}))

// Cuántas veces se creó el mapa de cada base: un intento nuevo monta un mapa nuevo
const montajes = vi.hoisted(() => [] as string[])

vi.mock('../componentes/MapaReal', async () => {
  const { useEffect } = await import('react')
  return {
    default: function MapaRealFalso(props: {
      base: string
      onCambioDeEstado: (estado: EstadoMapaReal) => void
    }) {
      useEffect(() => {
        montajes.push(props.base)
      }, [props.base])
      return (
        <div data-testid="mapa-real" data-base={props.base}>
          <button type="button" onClick={() => props.onCambioDeEstado('fallo')}>
            el mapa falló
          </button>
          <button type="button" onClick={() => props.onCambioDeEstado('listo')}>
            el mapa cargó
          </button>
        </div>
      )
    },
  }
})

const SIEMPRE_CERO = () => 0
const CONFIG: ConfigMapaReal = {
  clave: 'clave-falsa',
  urlsTeselas: {
    satelite: 'https://satelite.test/{z}/{y}/{x}',
    calles: 'https://calles.test/{z}/{y}/{x}',
  },
}
const botonVista = (nombre: string) => screen.getByRole('button', { name: nombre })
const avanzar = (milisegundos: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milisegundos)
  })

describe('VistaMapa: caída del satélite al ilustrado', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', 'http://api.prueba.invalid/v1')
    vi.stubEnv('VITE_USAR_MOCKS', 'true')
    vi.stubEnv('VITE_ESRI_CLAVE', '')
    vi.useFakeTimers()
    window.history.replaceState(null, '', '/mapa')
    montajes.length = 0
    vi.mocked(obtenerSectores).mockResolvedValue(sectoresMock)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.mocked(obtenerSectores).mockReset()
    invalidarCacheCampus()
    vi.unstubAllEnvs()
  })

  async function abrir() {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} configMapaReal={CONFIG} />)
    await avanzar(0)
  }

  it('si el mapa avisa que falló, pasa al ilustrado y avisa con un estado accesible', async () => {
    await abrir()
    expect(screen.getByTestId('mapa-real')).toHaveAttribute('data-base', 'satelite')
    expect(screen.queryByText(TEXTOS_SATELITE.avisoCaidaSatelite)).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'el mapa falló' }))

    expect(screen.queryByTestId('mapa-real')).toBeNull()
    expect(botonVista(TEXTOS_SATELITE.ilustrado)).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('status')).toHaveTextContent(TEXTOS_SATELITE.avisoCaidaSatelite)
    // El mapa no queda en blanco: se ven los sectores del ilustrado
    expect(screen.getAllByRole('button', { name: /^Sector 1,/ })).not.toHaveLength(0)
  })

  it('si el satélite no muestra nada en el plazo, cae al ilustrado', async () => {
    await abrir()
    await avanzar(SATELITE_PLAZO_FALLBACK_MS - 100)
    expect(screen.getByTestId('mapa-real')).toBeInTheDocument()
    expect(screen.queryByText(TEXTOS_SATELITE.avisoCaidaSatelite)).toBeNull()

    await avanzar(200)
    expect(screen.queryByTestId('mapa-real')).toBeNull()
    expect(screen.getByText(TEXTOS_SATELITE.avisoCaidaSatelite)).toBeInTheDocument()
  })

  it('si el satélite carga a tiempo, no cae ni avisa', async () => {
    await abrir()
    fireEvent.click(screen.getByRole('button', { name: 'el mapa cargó' }))
    await avanzar(SATELITE_PLAZO_FALLBACK_MS * 2)
    expect(screen.getByTestId('mapa-real')).toHaveAttribute('data-base', 'satelite')
    expect(screen.queryByText(TEXTOS_SATELITE.avisoCaidaSatelite)).toBeNull()
  })

  it('elegir Satélite a mano después de la caída lo intenta de nuevo y quita el aviso', async () => {
    await abrir()
    fireEvent.click(screen.getByRole('button', { name: 'el mapa falló' }))
    expect(montajes).toEqual(['satelite'])

    fireEvent.click(botonVista(TEXTOS_SATELITE.satelite))
    expect(screen.getByTestId('mapa-real')).toHaveAttribute('data-base', 'satelite')
    expect(montajes).toEqual(['satelite', 'satelite'])
    expect(screen.queryByText(TEXTOS_SATELITE.avisoCaidaSatelite)).toBeNull()

    // Y si vuelve a fallar, vuelve a caer
    await avanzar(SATELITE_PLAZO_FALLBACK_MS + 100)
    expect(screen.queryByTestId('mapa-real')).toBeNull()
    expect(screen.getByText(TEXTOS_SATELITE.avisoCaidaSatelite)).toBeInTheDocument()
  })

  it('el aviso se va al elegir cualquier otra vista', async () => {
    await abrir()
    fireEvent.click(screen.getByRole('button', { name: 'el mapa falló' }))
    fireEvent.click(botonVista(TEXTOS_SATELITE.calles))
    expect(screen.getByTestId('mapa-real')).toHaveAttribute('data-base', 'calles')
    expect(screen.queryByText(TEXTOS_SATELITE.avisoCaidaSatelite)).toBeNull()
  })

  it('Calles no cae solo: su fallo sigue siendo del propio mapa', async () => {
    await abrir()
    fireEvent.click(botonVista(TEXTOS_SATELITE.calles))
    fireEvent.click(screen.getByRole('button', { name: 'el mapa falló' }))
    await avanzar(SATELITE_PLAZO_FALLBACK_MS * 2)
    expect(screen.getByTestId('mapa-real')).toHaveAttribute('data-base', 'calles')
    expect(screen.queryByText(TEXTOS_SATELITE.avisoCaidaSatelite)).toBeNull()
  })

  it('el plazo no corre mientras llegan los sectores', async () => {
    vi.mocked(obtenerSectores).mockReturnValue(new Promise(() => {}))
    render(<VistaMapa aleatorio={SIEMPRE_CERO} configMapaReal={CONFIG} />)
    await avanzar(SATELITE_PLAZO_FALLBACK_MS * 3)
    expect(screen.queryByText(TEXTOS_SATELITE.avisoCaidaSatelite)).toBeNull()
    // El esqueleto ya marca Satélite como la vista que viene
    expect(botonVista(TEXTOS_SATELITE.satelite)).toHaveAttribute('aria-pressed', 'true')
  })

  it('un enlace con sector y árbol conserva su selección y abre en Satélite', async () => {
    window.history.replaceState(
      null,
      '',
      `/mapa?${PARAMETROS_URL.sector}=1&${PARAMETROS_URL.arbol}=S01-A164`,
    )
    await abrir()
    expect(screen.getByTestId('mapa-real')).toHaveAttribute('data-base', 'satelite')
    expect(window.location.search).toBe('?sector=1&arbol=S01-A164')
  })
})
