import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SectorFeature } from '@/api/cliente'
import { ATRIBUTO_TEMA, SECTOR_COLORES_CANTIDAD, TEMAS } from '@/config/constantes'
import type { ConfigMapaReal } from '@/config/entorno'
import {
  ATRIBUCION_OSM,
  ATRIBUCION_POR_BASE,
  ENLACE_ATRIBUCION_OSM,
  ENLACE_ATRIBUCION_POR_BASE,
  SATELITE_CAPA_BORDE,
  SATELITE_CAPA_BORDE_PROVISIONAL,
  SATELITE_CAPA_CONTORNO,
  SATELITE_CAPA_RELLENO,
  SATELITE_FUENTE_SECTORES,
  TEXTOS_SATELITE,
} from '@/config/satelite'
import { sectoresMock } from '@/mocks'
import {
  MapaFalso,
  MarcadorFalso,
  ponerTrabajador,
  reiniciarMapLibreFalso,
  ultimoMapa,
} from './mapLibreFalso'
import MapaReal from './MapaReal'

// MapLibre necesita WebGL, que jsdom no tiene: se reemplaza por el doble compartido.
vi.mock('maplibre-gl', async () => (await import('./mapLibreFalso')).moduloFalso)

const CONFIG: ConfigMapaReal = {
  clave: 'k&1',
  urlsTeselas: {
    satelite: 'https://satelite.test/{z}/{y}/{x}',
    calles: 'https://calles.test/{z}/{y}/{x}',
  },
}
const SECTORES = sectoresMock.features as SectorFeature[]

function pintar(propiedades: Partial<React.ComponentProps<typeof MapaReal>> = {}) {
  const props = {
    sectores: SECTORES,
    sectorSeleccionado: null,
    config: CONFIG,
    base: 'satelite' as const,
    onSeleccionar: vi.fn(),
    onAbrirArbol: vi.fn(),
    onCambioDeEstado: vi.fn(),
    ...propiedades,
  }
  return { ...render(<MapaReal {...props} />), props }
}

const cargar = () => act(() => ultimoMapa().disparar('load'))

function simularMovimientoReducido(reducido: boolean) {
  vi.stubGlobal('matchMedia', (consulta: string) => ({
    matches: reducido,
    media: consulta,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

describe('MapaReal', () => {
  beforeEach(() => {
    reiniciarMapLibreFalso()
    simularMovimientoReducido(false)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it.each([
    ['satelite', 'https://satelite.test/{z}/{y}/{x}?token=k%261'],
    ['calles', 'https://calles.test/{z}/{y}/{x}'],
  ] as const)(
    'en «%s» pide las teselas de esa base (solo el satélite lleva la clave, escapada) y la atribución queda visible',
    (base, url) => {
      pintar({ base })
      const estilo = ultimoMapa().opciones.style as { sources: { imagen: { tiles: string[] } } }
      expect(estilo.sources.imagen.tiles).toEqual([url])
      expect(screen.getByRole('region', { name: TEXTOS_SATELITE.etiquetaMapa[base] })).toBeVisible()
      const atribucion = screen.getByRole('link', { name: ATRIBUCION_POR_BASE[base] })
      expect(atribucion).toBeVisible()
      expect(atribucion).toHaveAttribute('href', ENLACE_ATRIBUCION_POR_BASE[base])
    },
  )

  it.each(['calles', 'satelite'] as const)(
    'en «%s» el crédito «© OpenStreetMap» está siempre visible (calles y contornos de los sectores)',
    (base) => {
      pintar({ base })
      const enlaces = screen.getAllByRole('link', { name: ATRIBUCION_OSM })
      expect(enlaces.length).toBeGreaterThanOrEqual(1)
      for (const enlace of enlaces) {
        expect(enlace).toBeVisible()
        expect(enlace).toHaveAttribute('href', ENLACE_ATRIBUCION_OSM)
      }
    },
  )

  it('al cargar agrega los sectores, encuadra el campus y avisa que está listo', async () => {
    const { props } = pintar()
    expect(props.onCambioDeEstado).not.toHaveBeenCalledWith('listo')
    await cargar()
    expect(ultimoMapa().capas).toContain(SATELITE_CAPA_RELLENO)
    expect(ultimoMapa().camara).toEqual(['resize', 'fitBounds'])
    expect(props.onCambioDeEstado).toHaveBeenLastCalledWith('listo')
  })

  it('los árboles ya no son capas del mapa: solo quedan la fuente y las capas de los sectores', async () => {
    pintar()
    await cargar()
    expect(ultimoMapa().fuentes).toEqual([SATELITE_FUENTE_SECTORES])
    expect([...ultimoMapa().capas].sort()).toEqual(
      [
        SATELITE_CAPA_RELLENO,
        SATELITE_CAPA_CONTORNO,
        SATELITE_CAPA_BORDE,
        SATELITE_CAPA_BORDE_PROVISIONAL,
      ].sort(),
    )
    expect(ultimoMapa().imagenes).toEqual([])
  })

  it('la espera la dibuja quien lo usa: el mapa no pinta su propio aviso de carga', () => {
    pintar()
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('con movimiento reducido la cámara salta en vez de volar', async () => {
    simularMovimientoReducido(true)
    pintar()
    await cargar()
    expect(ultimoMapa().camara).toEqual(['resize', 'jumpTo'])
  })

  describe('un color por sector', () => {
    const PALETA = Array.from({ length: SECTOR_COLORES_CANTIDAD }, (_, i) => `color-${i}`)
    const poner = (prefijo: string) =>
      PALETA.forEach((color, i) =>
        document.documentElement.style.setProperty(`--sector-color-${i}`, `${prefijo}${color}`),
      )
    const expresionDe = (paleta: string[]) => [
      'to-color',
      ['at', ['get', 'indiceColor'], ['literal', paleta]],
    ]

    afterEach(() => {
      PALETA.forEach((_, i) => document.documentElement.style.removeProperty(`--sector-color-${i}`))
      document.documentElement.removeAttribute(ATRIBUTO_TEMA)
    })

    it('el relleno y los dos bordes toman el color de cada sector de la paleta de los tokens', async () => {
      poner('')
      pintar()
      await cargar()
      const { definiciones } = ultimoMapa()
      const esperado = expresionDe(PALETA)
      expect(
        (definiciones[SATELITE_CAPA_RELLENO].paint as Record<string, unknown>)['fill-color'],
      ).toEqual(esperado)
      for (const capa of [SATELITE_CAPA_BORDE, SATELITE_CAPA_BORDE_PROVISIONAL]) {
        expect((definiciones[capa].paint as Record<string, unknown>)['line-color']).toEqual(
          esperado,
        )
      }
    })

    it('al cambiar el tema se vuelve a leer la paleta', async () => {
      poner('')
      pintar()
      await cargar()
      poner('otro-')
      document.documentElement.setAttribute(ATRIBUTO_TEMA, TEMAS.claro)
      const nueva = expresionDe(PALETA.map((color) => `otro-${color}`))
      await waitFor(() =>
        expect(ultimoMapa().pintura[`${SATELITE_CAPA_RELLENO}.fill-color`]).toEqual(nueva),
      )
      expect(ultimoMapa().pintura[`${SATELITE_CAPA_BORDE}.line-color`]).toEqual(nueva)
      expect(ultimoMapa().pintura[`${SATELITE_CAPA_BORDE_PROVISIONAL}.line-color`]).toEqual(nueva)
    })
  })

  it('el límite es continuo si el sector es real y punteado si es provisional', async () => {
    pintar()
    await cargar()
    const real = ultimoMapa().definiciones[SATELITE_CAPA_BORDE]
    const provisional = ultimoMapa().definiciones[SATELITE_CAPA_BORDE_PROVISIONAL]
    expect(real.filter).toEqual(['!=', ['get', 'provisional'], true])
    expect((real.paint as Record<string, unknown>)['line-dasharray']).toBeUndefined()
    expect(provisional.filter).toEqual(['==', ['get', 'provisional'], true])
    expect((provisional.paint as Record<string, unknown>)['line-dasharray']).toEqual([2, 2])
  })

  it('le da a MapLibre el worker empaquetado y pone el nombre de cada sector sobre el mapa', async () => {
    MarcadorFalso.creados = []
    pintar()
    await cargar()
    expect(ponerTrabajador).toHaveBeenCalledWith(expect.any(String))
    expect(MarcadorFalso.creados.map((marcador) => marcador.texto)).toEqual(
      SECTORES.map((sector) => sector.properties.nombre),
    )
    expect(
      MarcadorFalso.creados.every(
        (marcador) => marcador.posicion[0] !== 0 || marcador.posicion[1] !== 0,
      ),
    ).toBe(true)
  })

  it.each([
    ['calles', 'mapa-satelite__etiqueta--calles'],
    ['satelite', 'mapa-satelite__etiqueta--satelite'],
  ] as const)('en «%s» los nombres de sector llevan su clase de contraste', async (base, clase) => {
    pintar({ base })
    await cargar()
    expect(MarcadorFalso.creados).toHaveLength(SECTORES.length)
    // Los nombres son marcadores HTML: la clase se pone en el elemento que se le da al marcador
    expect(
      MarcadorFalso.creados.every((marcador) => marcador.elemento.classList.contains(clase)),
    ).toBe(true)
  })

  it('quita los nombres del mapa al salir y los vuelve a poner si cambian los sectores', async () => {
    MarcadorFalso.creados = []
    const { rerender, props, unmount } = pintar()
    await cargar()
    expect(MarcadorFalso.creados).toHaveLength(SECTORES.length)
    expect(MarcadorFalso.creados.some((marcador) => marcador.removido)).toBe(false)

    rerender(<MapaReal {...props} sectores={SECTORES.slice(0, 2)} />)
    const primerosCreados = MarcadorFalso.creados.slice(0, SECTORES.length)
    expect(primerosCreados.every((marcador) => marcador.removido)).toBe(true)
    expect(MarcadorFalso.creados).toHaveLength(SECTORES.length + 2)

    unmount()
    expect(MarcadorFalso.creados.every((marcador) => marcador.removido)).toBe(true)
  })

  it('no recrea el mapa cuando la vista se vuelve a dibujar con la misma configuración', async () => {
    const { rerender, props } = pintar()
    await cargar()
    const primero = ultimoMapa()
    rerender(<MapaReal {...props} config={{ ...CONFIG }} sectorSeleccionado={1} />)
    expect(MapaFalso.instancias).toHaveLength(1)
    expect(primero.removido).toBe(false)
  })

  it('un clic en un sector lo selecciona', async () => {
    const { props } = pintar()
    await cargar()
    ultimoMapa().consultas[SATELITE_CAPA_RELLENO] = [{ properties: { id: 3 } }]
    act(() => ultimoMapa().disparar('click', { point: { x: 1, y: 1 }, originalEvent: {} }))
    expect(props.onSeleccionar).toHaveBeenCalledWith(3)
    expect(props.onAbrirArbol).not.toHaveBeenCalled()
  })

  it('los sectores se pueden elegir con los botones, sin usar el mapa', () => {
    const { props } = pintar({ sectorSeleccionado: 2 })
    const botones = screen.getAllByRole('button', { name: /^Sector \d/ })
    expect(botones).toHaveLength(SECTORES.length)
    expect(screen.getByRole('button', { name: /^Sector 2/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    fireEvent.click(botones[0])
    expect(props.onSeleccionar).toHaveBeenCalledWith(SECTORES[0].id)
  })

  it('si el mapa no se puede crear avisa y Reintentar lo vuelve a intentar', async () => {
    MapaFalso.fallarAlCrear = true
    pintar()
    expect(await screen.findByRole('alert')).toHaveTextContent(TEXTOS_SATELITE.errorTitulo.satelite)

    MapaFalso.fallarAlCrear = false
    fireEvent.click(screen.getByRole('button', { name: /reintentar/i }))
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
    expect(MapaFalso.instancias).toHaveLength(1)
  })

  it('avisa «cargando» al empezar y cada vez que el mapa se vuelve a crear, y «fallo» si no se puede', async () => {
    const { props, rerender } = pintar()
    expect(props.onCambioDeEstado).toHaveBeenLastCalledWith('cargando')
    await cargar()
    rerender(<MapaReal {...props} base="calles" />)
    expect(props.onCambioDeEstado).toHaveBeenLastCalledWith('cargando')

    MapaFalso.fallarAlCrear = true
    const otro = pintar()
    await screen.findByRole('alert')
    expect(otro.props.onCambioDeEstado).toHaveBeenLastCalledWith('fallo')
  })

  it('al salir destruye el mapa', () => {
    const { unmount } = pintar()
    const mapa = ultimoMapa()
    unmount()
    expect(mapa.removido).toBe(true)
  })
})
