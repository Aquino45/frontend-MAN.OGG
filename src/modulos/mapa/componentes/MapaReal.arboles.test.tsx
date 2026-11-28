import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SectorFeature } from '@/api/cliente'
import type { ConfigMapaReal } from '@/config/entorno'
import {
  SATELITE_CAPA_RELLENO,
  SATELITE_RADIO_PUNTO_PX,
  SATELITE_TOLERANCIA_CLIC_PX,
} from '@/config/satelite'
import { arbolesSector1Mock, sectoresMock } from '@/mocks'
import { PIXELES_POR_GRADO_FALSOS, reiniciarMapLibreFalso, ultimoMapa } from './mapLibreFalso'
import MapaReal from './MapaReal'

vi.mock('maplibre-gl', async () => (await import('./mapLibreFalso')).moduloFalso)

const CONFIG: ConfigMapaReal = {
  clave: 'clave-falsa',
  urlsTeselas: {
    satelite: 'https://satelite.test/{z}/{y}/{x}',
    calles: 'https://calles.test/{z}/{y}/{x}',
  },
}
const SECTORES = sectoresMock.features as SectorFeature[]
const ARBOLES = arbolesSector1Mock.features
const MOLLE = ARBOLES.find((arbol) => arbol.properties.codigo === 'S01-A001')
const [LONGITUD_MOLLE, LATITUD_MOLLE] = MOLLE?.geometry?.coordinates ?? [0, 0]
// Dónde cae el molle en la pantalla del mapa falso
const MOLLE_EN_PANTALLA = {
  x: LONGITUD_MOLLE * PIXELES_POR_GRADO_FALSOS,
  y: LATITUD_MOLLE * PIXELES_POR_GRADO_FALSOS,
}
const ALCANCE_PX = SATELITE_RADIO_PUNTO_PX + SATELITE_TOLERANCIA_CLIC_PX

function pintar(propiedades: Partial<React.ComponentProps<typeof MapaReal>> = {}) {
  const props = {
    sectores: SECTORES,
    sectorSeleccionado: 1,
    arboles: ARBOLES,
    arbolResaltado: null,
    config: CONFIG,
    base: 'satelite' as const,
    onSeleccionar: vi.fn(),
    onAbrirArbol: vi.fn(),
    onResaltarArbol: vi.fn(),
    ...propiedades,
  }
  return { ...render(<MapaReal {...props} />), props }
}

const cargar = () => act(() => ultimoMapa().disparar('load'))
const marcadores = () => ultimoMapa().contenedor.querySelectorAll('.marcador-arbol')
const clicEnElMapa = (punto: { x: number; y: number }, objetivo: unknown = null) =>
  act(() => ultimoMapa().disparar('click', { point: punto, originalEvent: { target: objetivo } }))

describe('MapaReal: árboles del sector abierto', () => {
  beforeEach(() => {
    reiniciarMapLibreFalso()
    vi.stubGlobal('matchMedia', (consulta: string) => ({
      matches: false,
      media: consulta,
      addEventListener: () => {},
      removeEventListener: () => {},
    }))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('con un sector abierto hay un marcador por árbol con ubicación', async () => {
    pintar()
    expect(marcadores()).toHaveLength(0)
    await cargar()
    expect(marcadores()).toHaveLength(ARBOLES.length)
    expect(screen.getByRole('button', { name: 'S01-A001, Molle' })).toHaveClass('punto-arbol')
  })

  it('sin sector abierto no hay marcadores de árboles', async () => {
    pintar({ sectorSeleccionado: null })
    await cargar()
    expect(marcadores()).toHaveLength(0)
  })

  it('clic, Enter y espacio en un marcador abren la cartilla', async () => {
    const { props } = pintar()
    await cargar()
    const molle = screen.getByRole('button', { name: 'S01-A001, Molle' })
    fireEvent.click(molle)
    fireEvent.keyDown(molle, { key: 'Enter' })
    fireEvent.keyDown(molle, { key: ' ' })
    expect(props.onAbrirArbol).toHaveBeenCalledTimes(3)
    expect(props.onAbrirArbol).toHaveBeenLastCalledWith('S01-A001')
  })

  it('el clic en un marcador no selecciona el sector que tiene debajo', async () => {
    const { props } = pintar()
    await cargar()
    ultimoMapa().consultas[SATELITE_CAPA_RELLENO] = [{ properties: { id: 3 } }]
    const molle = screen.getByRole('button', { name: 'S01-A001, Molle' })
    // El clic del marcador también le llega al mapa, porque el marcador cuelga de su contenedor
    clicEnElMapa(MOLLE_EN_PANTALLA, molle)
    expect(props.onSeleccionar).not.toHaveBeenCalled()
    expect(props.onAbrirArbol).not.toHaveBeenCalled()
  })

  it('un clic que cae cerca de un árbol lo abre: el margen alrededor del puntero se conserva', async () => {
    const { props } = pintar()
    await cargar()
    ultimoMapa().consultas[SATELITE_CAPA_RELLENO] = [{ properties: { id: 3 } }]
    clicEnElMapa({ x: MOLLE_EN_PANTALLA.x + ALCANCE_PX - 1, y: MOLLE_EN_PANTALLA.y })
    expect(props.onAbrirArbol).toHaveBeenCalledWith('S01-A001')
    expect(props.onSeleccionar).not.toHaveBeenCalled()
  })

  it('un clic lejos de todo árbol selecciona el sector', async () => {
    const { props } = pintar()
    await cargar()
    ultimoMapa().consultas[SATELITE_CAPA_RELLENO] = [{ properties: { id: 3 } }]
    clicEnElMapa({ x: MOLLE_EN_PANTALLA.x + 1, y: MOLLE_EN_PANTALLA.y + 90_000_000 })
    expect(props.onAbrirArbol).not.toHaveBeenCalled()
    expect(props.onSeleccionar).toHaveBeenCalledWith(3)
  })

  it('el resaltado va en los dos sentidos: de la lista al marcador y del marcador a la lista', async () => {
    const { props, rerender } = pintar()
    await cargar()
    const molle = screen.getByRole('button', { name: 'S01-A001, Molle' })
    expect(molle).not.toHaveClass('punto-arbol--resaltado')
    rerender(<MapaReal {...props} arbolResaltado="S01-A001" />)
    expect(screen.getByRole('button', { name: 'S01-A001, Molle' })).toHaveClass(
      'punto-arbol--resaltado',
    )
    fireEvent.pointerEnter(molle)
    expect(props.onResaltarArbol).toHaveBeenLastCalledWith('S01-A001')
    fireEvent.pointerLeave(molle)
    expect(props.onResaltarArbol).toHaveBeenLastCalledWith(null)
  })

  it('al cerrar el sector se quitan sus marcadores', async () => {
    const { props, rerender } = pintar()
    await cargar()
    expect(marcadores()).toHaveLength(ARBOLES.length)
    rerender(<MapaReal {...props} sectorSeleccionado={null} arboles={undefined} />)
    expect(marcadores()).toHaveLength(0)
  })

  it('al cambiar de base se quitan con el mapa viejo y vuelven con el nuevo, sin duplicarse', async () => {
    const { props, rerender } = pintar()
    await cargar()
    const mapaViejo = ultimoMapa()
    rerender(<MapaReal {...props} base="calles" />)
    expect(mapaViejo.removido).toBe(true)
    expect(mapaViejo.contenedor.querySelectorAll('.marcador-arbol')).toHaveLength(0)
    await cargar()
    expect(marcadores()).toHaveLength(ARBOLES.length)
  })

  it('al salir de la vista no queda ningún marcador', async () => {
    const { unmount } = pintar()
    await cargar()
    const contenedor = ultimoMapa().contenedor
    unmount()
    expect(contenedor.querySelectorAll('.marcador-arbol')).toHaveLength(0)
  })
})
