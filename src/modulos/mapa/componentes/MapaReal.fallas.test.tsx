import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SectorFeature } from '@/api/cliente'
import type { ConfigMapaReal } from '@/config/entorno'
import {
  SATELITE_ESPERA_REINTENTO_MS,
  SATELITE_FUENTE_IMAGEN,
  SATELITE_PLAZO_CARGA_MS,
  SATELITE_REINTENTOS_TESELAS,
  TEXTOS_SATELITE,
} from '@/config/satelite'
import { sectoresMock } from '@/mocks'
import { limitesDeSector, limitesDeSectores } from '../lib/geojsonSatelite'
import { MapaFalso, mapasVivos, reiniciarMapLibreFalso, ultimoMapa } from './mapLibreFalso'
import MapaReal from './MapaReal'

vi.mock('maplibre-gl', async () => (await import('./mapLibreFalso')).moduloFalso)

const CLAVE = 'clave-secreta-de-prueba'
const CONFIG: ConfigMapaReal = {
  clave: CLAVE,
  urlsTeselas: {
    satelite: 'https://satelite.test/{z}/{y}/{x}',
    calles: 'https://calles.test/{z}/{y}/{x}',
  },
}
const SECTORES = sectoresMock.features as SectorFeature[]
// Como llega de MapLibre el error de una tesela: con el estado HTTP y la dirección (que lleva la clave)
const falloDeTesela = (estado: number) => ({
  error: Object.assign(
    new Error(`AJAXError (${estado}): https://satelite.test/1/1/1?token=${CLAVE}`),
    {
      status: estado,
      url: `https://satelite.test/1/1/1?token=${CLAVE}`,
    },
  ),
  tile: {},
  sourceId: SATELITE_FUENTE_IMAGEN,
})
const TESELA_BUENA = { dataType: 'source', tile: {}, sourceId: SATELITE_FUENTE_IMAGEN }

function pintar(propiedades: Partial<React.ComponentProps<typeof MapaReal>> = {}) {
  const props = {
    sectores: SECTORES,
    sectorSeleccionado: null,
    config: CONFIG,
    base: 'satelite' as const,
    onSeleccionar: vi.fn(),
    onAbrirArbol: vi.fn(),
    onCambioDeEstado: vi.fn(),
    onVerIlustrado: vi.fn(),
    ...propiedades,
  }
  return { ...render(<MapaReal {...props} />), props }
}

const disparar = (evento: string, carga?: unknown) =>
  act(() => ultimoMapa().disparar(evento, carga))
const avanzar = (milisegundos: number) => act(() => vi.advanceTimersByTime(milisegundos))
const alerta = () => screen.queryByRole('alert')

describe('MapaReal: fallas de carga', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    reiniciarMapLibreFalso()
    vi.stubGlobal('matchMedia', (consulta: string) => ({
      matches: false,
      media: consulta,
      addEventListener: () => {},
      removeEventListener: () => {},
    }))
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  describe('errores recuperables', () => {
    it('una tesela fallida antes de «load» no lleva al error: el mapa sigue y carga', () => {
      const { props } = pintar()
      disparar('error', falloDeTesela(500))
      disparar('data', TESELA_BUENA)
      disparar('load')
      expect(alerta()).toBeNull()
      expect(props.onCambioDeEstado).toHaveBeenLastCalledWith('listo')
      expect(mapasVivos()).toHaveLength(1)
    })

    it('el mapa se muestra con la primera tesela que llega, sin esperar a que terminen todas', () => {
      const { props } = pintar()
      expect(props.onCambioDeEstado).toHaveBeenLastCalledWith('cargando')
      disparar('data', TESELA_BUENA)
      expect(props.onCambioDeEstado).toHaveBeenLastCalledWith('listo')
      // Ya a la vista, el plazo de carga deja de correr aunque falten teselas
      avanzar(SATELITE_PLAZO_CARGA_MS * 2)
      expect(alerta()).toBeNull()
    })

    it('vuelve a pedir las teselas con una espera que crece, y no más veces que el tope', () => {
      pintar()
      disparar('data', TESELA_BUENA)
      disparar('load')
      for (let reintento = 0; reintento < SATELITE_REINTENTOS_TESELAS; reintento++) {
        disparar('error', falloDeTesela(503))
        const espera = SATELITE_ESPERA_REINTENTO_MS * 2 ** reintento
        avanzar(espera - 1)
        expect(ultimoMapa().recargas).toHaveLength(reintento)
        avanzar(1)
        expect(ultimoMapa().recargas).toHaveLength(reintento + 1)
      }
      // Agotados los reintentos, el mapa que ya mostró algo se queda como está
      disparar('error', falloDeTesela(503))
      avanzar(SATELITE_ESPERA_REINTENTO_MS * 2 ** (SATELITE_REINTENTOS_TESELAS + 1))
      expect(ultimoMapa().recargas).toHaveLength(SATELITE_REINTENTOS_TESELAS)
      expect(alerta()).toBeNull()
    })

    it('varias teselas que fallan juntas piden un solo reintento', () => {
      pintar()
      disparar('data', TESELA_BUENA)
      disparar('error', falloDeTesela(500))
      disparar('error', falloDeTesela(500))
      disparar('error', falloDeTesela(500))
      avanzar(SATELITE_ESPERA_REINTENTO_MS)
      expect(ultimoMapa().recargas).toHaveLength(1)
    })

    it('el reintento pide las mismas teselas de la base', () => {
      pintar({ base: 'calles' })
      disparar('error', falloDeTesela(500))
      avanzar(SATELITE_ESPERA_REINTENTO_MS)
      expect(ultimoMapa().recargas).toEqual([['https://calles.test/{z}/{y}/{x}']])
    })

    it('una tesela rechazada entre otras que sí cargan no es fatal', () => {
      pintar()
      disparar('data', TESELA_BUENA)
      disparar('error', falloDeTesela(403))
      disparar('load')
      expect(alerta()).toBeNull()
    })

    it('después de cargar, un error que no es de teselas se ignora', () => {
      pintar()
      disparar('load')
      disparar('error', { error: new Error('otra cosa') })
      expect(alerta()).toBeNull()
    })
  })

  describe('errores fatales', () => {
    it('todas las teselas rechazadas (clave no aceptada): aviso claro y mapa retirado', () => {
      const { props } = pintar()
      disparar('error', falloDeTesela(401))
      disparar('error', falloDeTesela(401))
      expect(alerta()).toBeNull()
      disparar('load')
      expect(alerta()).toHaveTextContent(TEXTOS_SATELITE.errorTitulo.satelite)
      expect(alerta()).toHaveTextContent(TEXTOS_SATELITE.fallos.clave)
      expect(props.onCambioDeEstado).toHaveBeenLastCalledWith('fallo')
      expect(mapasVivos()).toHaveLength(0)
    })

    it('sin conexión sostenida: si ninguna tesela carga tras los reintentos, avisa', () => {
      const { props } = pintar()
      disparar('error', falloDeTesela(0))
      disparar('load')
      // Aunque llegó «load», todavía no hay nada que mostrar: sigue en carga
      expect(props.onCambioDeEstado).not.toHaveBeenCalledWith('listo')
      for (let reintento = 0; reintento < SATELITE_REINTENTOS_TESELAS; reintento++) {
        avanzar(SATELITE_ESPERA_REINTENTO_MS * 2 ** reintento)
        expect(alerta()).toBeNull()
        disparar('error', falloDeTesela(0))
      }
      // El último reintento todavía tiene un momento para traer algo antes del aviso
      expect(alerta()).toBeNull()
      avanzar(SATELITE_ESPERA_REINTENTO_MS)
      expect(alerta()).toHaveTextContent(TEXTOS_SATELITE.fallos['sin-conexion'])
      expect(props.onCambioDeEstado).toHaveBeenLastCalledWith('fallo')
      expect(mapasVivos()).toHaveLength(0)
    })

    it('un error atrasado justo después del último reintento no adelanta el aviso', () => {
      const { props } = pintar()
      disparar('error', falloDeTesela(0))
      for (let reintento = 0; reintento < SATELITE_REINTENTOS_TESELAS; reintento++) {
        avanzar(SATELITE_ESPERA_REINTENTO_MS * 2 ** reintento)
        if (reintento < SATELITE_REINTENTOS_TESELAS - 1) disparar('error', falloDeTesela(0))
      }
      // Llega tarde el error de una tesela pedida antes del último reintento…
      disparar('error', falloDeTesela(0))
      expect(alerta()).toBeNull()
      // …y enseguida una de las que ese reintento volvió a pedir carga bien
      disparar('data', TESELA_BUENA)
      avanzar(SATELITE_ESPERA_REINTENTO_MS * 2)
      expect(alerta()).toBeNull()
      expect(props.onCambioDeEstado).toHaveBeenLastCalledWith('listo')
    })

    it('si la conexión vuelve durante los reintentos, el mapa termina de cargar', () => {
      const { props } = pintar()
      disparar('error', falloDeTesela(0))
      disparar('load')
      avanzar(SATELITE_ESPERA_REINTENTO_MS)
      disparar('data', TESELA_BUENA)
      expect(alerta()).toBeNull()
      expect(props.onCambioDeEstado).toHaveBeenLastCalledWith('listo')
    })

    it('vence el tiempo máximo sin «load»: aparece el aviso en vez de quedarse esperando', () => {
      const { props } = pintar()
      avanzar(SATELITE_PLAZO_CARGA_MS - 1)
      expect(alerta()).toBeNull()
      avanzar(1)
      expect(alerta()).toHaveTextContent(TEXTOS_SATELITE.fallos.lento)
      expect(props.onCambioDeEstado).toHaveBeenLastCalledWith('fallo')
      expect(mapasVivos()).toHaveLength(0)
    })

    it('si cargó a tiempo, el plazo ya no corre', () => {
      pintar()
      disparar('load')
      avanzar(SATELITE_PLAZO_CARGA_MS * 2)
      expect(alerta()).toBeNull()
    })

    it('sin WebGL el mapa no se puede crear: lo dice con palabras simples', async () => {
      MapaFalso.fallarAlCrear = true
      pintar({ base: 'calles' })
      await act(async () => {})
      expect(alerta()).toHaveTextContent(TEXTOS_SATELITE.errorTitulo.calles)
      expect(alerta()).toHaveTextContent(TEXTOS_SATELITE.fallos['sin-webgl'])
    })

    it('un error que no es de teselas antes de «load» (el estilo no carga) es fatal', () => {
      pintar()
      disparar('error', { error: new Error('estilo inválido') })
      expect(alerta()).toHaveTextContent(TEXTOS_SATELITE.fallos.otro)
      expect(mapasVivos()).toHaveLength(0)
    })
  })

  describe('salidas del error', () => {
    it('Reintentar vuelve a crear el mapa y a avisar que carga', () => {
      const { props } = pintar()
      avanzar(SATELITE_PLAZO_CARGA_MS)
      expect(MapaFalso.instancias).toHaveLength(1)
      fireEvent.click(screen.getByRole('button', { name: TEXTOS_SATELITE.reintentar }))
      expect(alerta()).toBeNull()
      expect(MapaFalso.instancias).toHaveLength(2)
      expect(mapasVivos()).toHaveLength(1)
      expect(props.onCambioDeEstado).toHaveBeenLastCalledWith('cargando')
      disparar('load')
      expect(props.onCambioDeEstado).toHaveBeenLastCalledWith('listo')
    })

    it('el botón a la vista ilustrada está siempre a mano en el error', () => {
      const { props } = pintar()
      avanzar(SATELITE_PLAZO_CARGA_MS)
      fireEvent.click(screen.getByRole('button', { name: TEXTOS_SATELITE.verIlustrado }))
      expect(props.onVerIlustrado).toHaveBeenCalledTimes(1)
    })

    it('desde el error de una base, pasar a la otra la intenta de cero', () => {
      const { props, rerender } = pintar()
      avanzar(SATELITE_PLAZO_CARGA_MS)
      expect(alerta()).not.toBeNull()
      rerender(<MapaReal {...props} base="calles" />)
      expect(alerta()).toBeNull()
      expect(mapasVivos()).toHaveLength(1)
    })
  })

  describe('sin fugas', () => {
    it('al desmontar quita el mapa y no quedan temporizadores ni escuchas', () => {
      const desconectar = vi.spyOn(MutationObserver.prototype, 'disconnect')
      const { unmount, props } = pintar()
      disparar('error', falloDeTesela(500))
      disparar('data', TESELA_BUENA)
      disparar('load')
      const mapa = ultimoMapa()
      // Con el mapa a la vista hay un reintento pendiente y escuchas del clic y del puntero
      expect(vi.getTimerCount()).toBeGreaterThan(0)
      expect(mapa.escuchas('click')).toBe(1)
      unmount()
      expect(mapa.removido).toBe(true)
      expect(vi.getTimerCount()).toBe(0)
      expect(desconectar).toHaveBeenCalled()
      expect(mapa.escuchas('click')).toBe(0)
      expect(mapa.escuchas('mousemove')).toBe(0)
      // Un evento tardío del mapa ya retirado no despierta nada
      const avisos = vi.mocked(props.onCambioDeEstado).mock.calls.length
      mapa.disparar('data', TESELA_BUENA)
      mapa.disparar('error', falloDeTesela(500))
      expect(vi.mocked(props.onCambioDeEstado).mock.calls).toHaveLength(avisos)
      expect(vi.getTimerCount()).toBe(0)
    })

    it('cambiar rápido de vista no deja dos mapas vivos ni reintentos del anterior', () => {
      const { props, rerender } = pintar()
      disparar('error', falloDeTesela(500))
      for (const base of ['calles', 'satelite', 'calles', 'satelite'] as const) {
        rerender(<MapaReal {...props} base={base} />)
        expect(mapasVivos()).toHaveLength(1)
      }
      expect(MapaFalso.instancias).toHaveLength(5)
      const anteriores = MapaFalso.instancias.slice(0, -1)
      avanzar(SATELITE_ESPERA_REINTENTO_MS * 4)
      expect(anteriores.every((mapa) => mapa.removido && mapa.recargas.length === 0)).toBe(true)
    })
  })

  it('la clave nunca aparece en el aviso ni en la consola', () => {
    const registros = (['error', 'warn', 'log', 'info'] as const).map((nivel) =>
      vi.spyOn(console, nivel).mockImplementation(() => {}),
    )
    pintar()
    disparar('error', falloDeTesela(401))
    disparar('load')
    expect(alerta()).not.toBeNull()
    expect(document.body.textContent).not.toContain(CLAVE)
    expect(document.body.innerHTML).not.toContain(CLAVE)
    for (const registro of registros) {
      expect(JSON.stringify(registro.mock.calls)).not.toContain(CLAVE)
    }
  })

  describe('encuadre inicial', () => {
    it('el mapa nace encuadrado en el campus: no pide teselas del mundo entero', () => {
      pintar()
      expect(ultimoMapa().opciones.bounds).toEqual(limitesDeSectores(SECTORES))
    })

    it('con un sector abierto nace encuadrado en ese sector', () => {
      pintar({ sectorSeleccionado: SECTORES[1].id })
      expect(ultimoMapa().opciones.bounds).toEqual(limitesDeSector(SECTORES, SECTORES[1].id))
    })
  })
})
