import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { obtenerSectores } from '@/api/cliente'
import { invalidarCacheCampus } from '@/compartido/cacheCampus'
import { TEXTOS_CARTILLA, TEXTOS_ESPECIE, TEXTOS_MAPA } from '@/config/constantes'
import type { ConfigMapaReal } from '@/config/entorno'
import { TEXTOS_SATELITE } from '@/config/satelite'
import { sectoresMock } from '@/mocks'
import { VistaMapa } from './VistaMapa'

vi.mock('@/api/cliente', async (importarOriginal) => ({
  ...(await importarOriginal<typeof import('@/api/cliente')>()),
  obtenerSectores: vi.fn(),
}))

// Configuraciones que recibió el mapa en cada dibujo (para ver que no llega un objeto nuevo cada vez)
const configsRecibidas = vi.hoisted(() => [] as unknown[])

// MapLibre necesita WebGL, que jsdom no tiene: el mapa real se reemplaza por un testigo.
vi.mock('../componentes/MapaReal', () => ({
  default: (props: {
    base: string
    config: unknown
    claveEspecie?: string | null
    onSeleccionar: (id: number) => void
    onVerIlustrado?: () => void
  }) => {
    configsRecibidas.push(props.config)
    return (
      <div data-testid="mapa-real" data-base={props.base} data-especie={props.claveEspecie ?? ''}>
        <button type="button" onClick={() => props.onSeleccionar(1)}>
          elegir sector 1
        </button>
        <button type="button" onClick={() => props.onVerIlustrado?.()}>
          salir al ilustrado
        </button>
      </div>
    )
  },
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

// Si la carga se demora, el esqueleto muestra los botones de vista deshabilitados: antes de
// elegir una vista se espera al botón de verdad, que es el que está habilitado.
async function elegirVista(nombre: string) {
  await waitFor(() => expect(screen.getByRole('button', { name: nombre })).toBeEnabled())
  fireEvent.click(screen.getByRole('button', { name: nombre }))
}

describe('VistaMapa: calles y satélite', () => {
  beforeEach(() => {
    // El panel del sector pide sus árboles: con mocks y sin depender de un .env local
    vi.stubEnv('VITE_API_URL', 'http://api.prueba.invalid/v1')
    vi.stubEnv('VITE_USAR_MOCKS', 'true')
    obtenerSectoresFalso.mockResolvedValue(sectoresMock)
  })

  afterEach(() => {
    obtenerSectoresFalso.mockReset()
    invalidarCacheCampus()
    vi.unstubAllEnvs()
  })

  it('sin clave de Esri hay calles pero no satélite, y no hay errores', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} configMapaReal={{ ...CONFIG, clave: null }} />)
    expect(await screen.findAllByRole('button', { name: /^Sector 1,/ })).not.toHaveLength(0)
    expect(screen.getByRole('button', { name: TEXTOS_SATELITE.calles })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: TEXTOS_SATELITE.satelite })).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('con clave empieza en la vista ilustrada y hay tres vistas', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} configMapaReal={CONFIG} />)
    const ilustrado = await screen.findByRole('button', { name: TEXTOS_SATELITE.ilustrado })
    expect(ilustrado).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: TEXTOS_SATELITE.calles })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: TEXTOS_SATELITE.satelite })).toBeInTheDocument()
    expect(screen.queryByTestId('mapa-real')).toBeNull()
  })

  it.each(['calles', 'satelite'] as const)(
    '«%s» muestra el mapa real con esa base y se vuelve al ilustrado',
    async (base) => {
      render(<VistaMapa aleatorio={SIEMPRE_CERO} configMapaReal={CONFIG} />)
      await elegirVista(TEXTOS_SATELITE[base])
      const mapa = await screen.findByTestId('mapa-real')
      expect(mapa).toHaveAttribute('data-base', base)
      expect(screen.getByRole('button', { name: TEXTOS_SATELITE[base] })).toHaveAttribute(
        'aria-pressed',
        'true',
      )
      expect(screen.queryAllByRole('button', { name: /^Sector 1,/ })).toHaveLength(0)

      fireEvent.click(screen.getByRole('button', { name: TEXTOS_SATELITE.ilustrado }))
      expect(screen.queryByTestId('mapa-real')).toBeNull()
      expect(await screen.findAllByRole('button', { name: /^Sector 1,/ })).not.toHaveLength(0)
    },
  )

  it.each(['calles', 'satelite'] as const)(
    'en «%s» la leyenda lista los 5 sectores con su color',
    async (base) => {
      render(<VistaMapa aleatorio={SIEMPRE_CERO} configMapaReal={CONFIG} />)
      await elegirVista(TEXTOS_SATELITE[base])
      await screen.findByTestId('mapa-real')
      const lista = screen.getByRole('group', { name: TEXTOS_MAPA.leyendaSectores })
      expect(lista.querySelectorAll('.leyenda-sectores__item')).toHaveLength(
        sectoresMock.features.length,
      )
    },
  )

  it.each(['calles', 'satelite'] as const)(
    'en «%s» la especie elegida llega al mapa y la leyenda explica la estrella',
    async (base) => {
      render(<VistaMapa aleatorio={SIEMPRE_CERO} configMapaReal={CONFIG} />)
      await elegirVista(TEXTOS_SATELITE[base])
      const mapa = await screen.findByTestId('mapa-real')
      expect(mapa).toHaveAttribute('data-especie', '')
      expect(screen.queryByText(TEXTOS_ESPECIE.leyenda)).toBeNull()

      fireEvent.click(screen.getByRole('button', { name: 'elegir sector 1' }))
      fireEvent.click(await screen.findByRole('button', { name: /^Huarango/ }))
      expect(screen.getByTestId('mapa-real')).toHaveAttribute('data-especie', 'prosopis pallida')
      expect(screen.getByText(TEXTOS_ESPECIE.leyenda)).toBeInTheDocument()

      // Con la cartilla abierta vuelve a la lista y, al elegir de nuevo la misma, se quita
      fireEvent.click(await screen.findByRole('button', { name: TEXTOS_CARTILLA.volverALista }))
      fireEvent.click(await screen.findByRole('button', { name: /^Huarango/ }))
      expect(screen.getByTestId('mapa-real')).toHaveAttribute('data-especie', '')
      expect(screen.queryByText(TEXTOS_ESPECIE.leyenda)).toBeNull()
    },
  )

  it('pasar de calles a satélite cambia la base sin quedarse con la anterior', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} configMapaReal={CONFIG} />)
    await elegirVista(TEXTOS_SATELITE.calles)
    expect(await screen.findByTestId('mapa-real')).toHaveAttribute('data-base', 'calles')
    fireEvent.click(screen.getByRole('button', { name: TEXTOS_SATELITE.satelite }))
    expect(screen.getByTestId('mapa-real')).toHaveAttribute('data-base', 'satelite')
  })

  it('el teñido ya no existe: no hay botón ni preferencia guardada', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} configMapaReal={CONFIG} />)
    await elegirVista(TEXTOS_SATELITE.satelite)
    await screen.findByTestId('mapa-real')
    expect(screen.queryByRole('button', { name: /teñido/i })).toBeNull()
  })

  it('elegir un sector en el mapa real abre su panel', async () => {
    render(<VistaMapa aleatorio={SIEMPRE_CERO} configMapaReal={CONFIG} />)
    await elegirVista(TEXTOS_SATELITE.calles)
    fireEvent.click(await screen.findByRole('button', { name: 'elegir sector 1' }))
    expect(await screen.findByRole('region', { name: 'Sector 1' })).toBeInTheDocument()
  })

  it.each(['calles', 'satelite'] as const)(
    'desde el error de «%s» se sale con un clic a la vista ilustrada, que no depende de teselas',
    async (base) => {
      render(<VistaMapa aleatorio={SIEMPRE_CERO} configMapaReal={CONFIG} />)
      await elegirVista(TEXTOS_SATELITE[base])
      fireEvent.click(await screen.findByRole('button', { name: 'salir al ilustrado' }))
      expect(screen.queryByTestId('mapa-real')).toBeNull()
      expect(screen.getByRole('button', { name: TEXTOS_SATELITE.ilustrado })).toHaveAttribute(
        'aria-pressed',
        'true',
      )
      expect(await screen.findAllByRole('button', { name: /^Sector 1,/ })).not.toHaveLength(0)
    },
  )

  it('lee la configuración del entorno una sola vez: el mapa nunca recibe un objeto nuevo', async () => {
    vi.stubEnv('VITE_ESRI_CLAVE', 'clave-del-entorno')
    configsRecibidas.length = 0
    const { rerender } = render(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    await elegirVista(TEXTOS_SATELITE.satelite)
    await screen.findByTestId('mapa-real')
    // Cada vez que la vista se vuelve a dibujar, la configuración debe seguir siendo la misma
    rerender(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    rerender(<VistaMapa aleatorio={SIEMPRE_CERO} />)
    expect(configsRecibidas.length).toBeGreaterThan(1)
    expect(new Set(configsRecibidas).size).toBe(1)
    expect(configsRecibidas[0]).toMatchObject({ clave: 'clave-del-entorno' })
    vi.unstubAllEnvs()
  })
})
