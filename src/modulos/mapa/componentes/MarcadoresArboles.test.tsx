import { fireEvent, render, screen } from '@testing-library/react'
import type { Map as MapaMapLibre } from 'maplibre-gl'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ArbolFeature } from '@/api/cliente'
import { ESTRELLA_CONTORNO } from '@/config/constantes'
import { arbolesSector1Mock } from '@/mocks'
import { arbolesDeVariasEspecies, ESPECIE_MOLLE } from '../lib/arbolesDePrueba'
import { MarcadoresArboles } from './MarcadoresArboles'

// MapLibre necesita WebGL: el marcador se reemplaza por uno falso que cuelga su elemento del mapa.
const falso = vi.hoisted(() => {
  class MarcadorFalso {
    static creados: MarcadorFalso[] = []
    elemento: HTMLElement
    posicion: [number, number] | null = null
    removido = false
    constructor({ element }: { element: HTMLElement }) {
      this.elemento = element
      MarcadorFalso.creados.push(this)
    }
    setLngLat(posicion: [number, number]) {
      this.posicion = posicion
      return this
    }
    addTo(mapa: { contenedor: HTMLElement }) {
      mapa.contenedor.appendChild(this.elemento)
      return this
    }
    remove() {
      this.removido = true
      this.elemento.remove()
      return this
    }
  }
  return { MarcadorFalso }
})

vi.mock('maplibre-gl', () => ({ Marker: falso.MarcadorFalso }))

const ARBOLES = arbolesSector1Mock.features
const VARIAS = arbolesDeVariasEspecies()
const NOMBRE_MOLLE_1 = 'T-M1, Molle. Especie seleccionada'
let sectorDePrueba = 500

function simularMovimientoReducido(reducido: boolean) {
  vi.stubGlobal('matchMedia', (consulta: string) => ({
    matches: reducido,
    media: consulta,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

function pintar(
  propiedades: Partial<React.ComponentProps<typeof MarcadoresArboles>> = {},
  arboles: readonly ArbolFeature[] = ARBOLES,
) {
  const contenedor = document.createElement('div')
  document.body.appendChild(contenedor)
  const props = {
    mapa: { contenedor } as unknown as MapaMapLibre,
    sectorId: sectorDePrueba++,
    arboles,
    codigoResaltado: null,
    claveEspecie: null,
    onResaltar: vi.fn(),
    onAbrir: vi.fn(),
    ...propiedades,
  }
  return { ...render(<MarcadoresArboles {...props} />), props, contenedor }
}

describe('MarcadoresArboles', () => {
  beforeEach(() => {
    falso.MarcadorFalso.creados = []
    simularMovimientoReducido(false)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('pone un marcador por árbol con ubicación, en su longitud y latitud', () => {
    const sinUbicacion = { ...ARBOLES[0], geometry: null }
    pintar({}, [sinUbicacion, ...ARBOLES.slice(1)])
    expect(falso.MarcadorFalso.creados).toHaveLength(ARBOLES.length - 1)
    const conUbicacion = ARBOLES[1]
    expect(
      falso.MarcadorFalso.creados.some(
        (marcador) =>
          marcador.posicion?.[0] === conUbicacion.geometry?.coordinates[0] &&
          marcador.posicion?.[1] === conUbicacion.geometry?.coordinates[1],
      ),
    ).toBe(true)
  })

  it('cada marcador lleva el punto del mapa ilustrado: enfocable, con nombre y con su forma', () => {
    pintar()
    expect(screen.getAllByRole('button')).toHaveLength(ARBOLES.length)
    const molle = screen.getByRole('button', { name: 'S01-A001, Molle' })
    expect(molle).toHaveClass('punto-arbol')
    expect(molle).toHaveAttribute('tabindex', '0')
    expect(molle.tagName.toLowerCase()).toBe('circle')
    // Sin especie elegida no hay estrellas, aunque la API marque un destacado
    expect(document.querySelectorAll('.punto-arbol--especie')).toHaveLength(0)
    expect(screen.getByRole('button', { name: 'S01-A012, Huarango' }).tagName.toLowerCase()).toBe(
      'circle',
    )
  })

  describe('especie seleccionada', () => {
    it('sus árboles con ubicación son estrellas, también en Calles y Satélite, y los demás círculos', () => {
      const { contenedor } = pintar({ claveEspecie: ESPECIE_MOLLE.clave }, VARIAS)
      const estrellas = contenedor.querySelectorAll('.punto-arbol--especie')
      expect([...estrellas].map((e) => e.getAttribute('data-codigo')).sort()).toEqual([
        'T-M1',
        'T-M2',
      ])
      expect(
        screen.getByRole('button', { name: NOMBRE_MOLLE_1 }).querySelector('path'),
      ).toHaveAttribute('d', ESTRELLA_CONTORNO)
      expect(screen.getByRole('button', { name: 'T-H1, Huarango' }).tagName.toLowerCase()).toBe(
        'circle',
      )
    })

    it('el lienzo del marcador crece para caber la estrella', () => {
      const { contenedor } = pintar({ claveEspecie: ESPECIE_MOLLE.clave }, VARIAS)
      const ancho = (codigo: string) =>
        Number(
          contenedor
            .querySelector(`[data-codigo="${codigo}"]`)
            ?.closest('svg')
            ?.getAttribute('width'),
        )
      expect(ancho('T-M1')).toBeGreaterThan(ancho('T-H1'))
    })

    it('las estrellas van al final, así quedan encima de los demás', () => {
      const { contenedor } = pintar({ claveEspecie: ESPECIE_MOLLE.clave }, VARIAS)
      const puntos = [...contenedor.querySelectorAll('.punto-arbol')]
      expect(puntos.slice(-2).every((p) => p.classList.contains('punto-arbol--especie'))).toBe(true)
    })

    it('al quitar la especie los marcadores vuelven a ser círculos', () => {
      const { contenedor, rerender, props } = pintar({ claveEspecie: ESPECIE_MOLLE.clave }, VARIAS)
      expect(contenedor.querySelectorAll('.punto-arbol--especie')).toHaveLength(2)
      rerender(<MarcadoresArboles {...props} claveEspecie={null} />)
      expect(contenedor.querySelectorAll('.punto-arbol--especie')).toHaveLength(0)
    })
  })

  it('el elemento del marcador no lleva rol ni foco propios: lo interactivo es el punto', () => {
    pintar()
    expect(falso.MarcadorFalso.creados).toHaveLength(ARBOLES.length)
    for (const marcador of falso.MarcadorFalso.creados) {
      expect(marcador.elemento).toHaveClass('marcador-arbol')
      expect(marcador.elemento).not.toHaveAttribute('role')
      expect(marcador.elemento).not.toHaveAttribute('tabindex')
    }
  })

  it.each([
    ['el punto', 'S01-A001, Molle', 'S01-A001'],
    ['otro punto', 'S01-A012, Huarango', 'S01-A012'],
  ])('clic, Enter y espacio en %s abren la cartilla', (_cual, nombre, codigo) => {
    const { props } = pintar()
    const punto = screen.getByRole('button', { name: nombre })
    fireEvent.click(punto)
    fireEvent.keyDown(punto, { key: 'Enter' })
    fireEvent.keyDown(punto, { key: ' ' })
    expect(props.onAbrir).toHaveBeenCalledTimes(3)
    expect(props.onAbrir).toHaveBeenLastCalledWith(codigo)
    fireEvent.keyDown(punto, { key: 'a' })
    expect(props.onAbrir).toHaveBeenCalledTimes(3)
  })

  it('hover y foco avisan el resaltado, y salir lo quita', () => {
    const { props } = pintar()
    const molle = screen.getByRole('button', { name: 'S01-A001, Molle' })
    fireEvent.pointerEnter(molle)
    expect(props.onResaltar).toHaveBeenLastCalledWith('S01-A001')
    fireEvent.pointerLeave(molle)
    expect(props.onResaltar).toHaveBeenLastCalledWith(null)
    fireEvent.focus(molle)
    expect(props.onResaltar).toHaveBeenLastCalledWith('S01-A001')
    fireEvent.blur(molle)
    expect(props.onResaltar).toHaveBeenLastCalledWith(null)
  })

  it('el árbol resaltado en la lista se marca en su marcador', () => {
    const { contenedor } = pintar({ codigoResaltado: 'S01-A012' })
    const resaltados = contenedor.querySelectorAll('.punto-arbol--resaltado')
    expect(resaltados).toHaveLength(1)
    expect(resaltados[0]).toHaveAttribute('data-codigo', 'S01-A012')
  })

  it('al cerrar el sector quita todos sus marcadores del mapa', () => {
    const { unmount, contenedor } = pintar()
    expect(contenedor.querySelectorAll('.marcador-arbol')).toHaveLength(ARBOLES.length)
    unmount()
    expect(falso.MarcadorFalso.creados.every((marcador) => marcador.removido)).toBe(true)
    expect(contenedor.querySelectorAll('.marcador-arbol')).toHaveLength(0)
  })

  it('si cambian los árboles, quita los que ya no están y no duplica los que siguen', () => {
    const { rerender, props, contenedor } = pintar()
    rerender(<MarcadoresArboles {...props} arboles={ARBOLES.slice(0, 2)} />)
    expect(contenedor.querySelectorAll('.marcador-arbol')).toHaveLength(2)
  })

  it('la primera vez que se entra al sector los puntos llegan en cascada; la segunda, ya están', () => {
    const primera = pintar({ sectorId: 9001 })
    const cascadas = (contenedor: HTMLElement) =>
      [...contenedor.querySelectorAll('.punto-arbol')].map((punto) =>
        punto.getAttribute('data-cascada'),
      )
    expect(new Set(cascadas(primera.contenedor))).toEqual(new Set(['true']))
    primera.unmount()
    const segunda = pintar({ sectorId: 9001 })
    expect(new Set(cascadas(segunda.contenedor))).toEqual(new Set(['false']))
  })

  it('con «reducir movimiento» no hay cascada', () => {
    simularMovimientoReducido(true)
    const { contenedor } = pintar({ sectorId: 9002 })
    expect(contenedor.querySelectorAll('.punto-arbol')).toHaveLength(ARBOLES.length)
    expect(contenedor.querySelector(".punto-arbol[data-cascada='true']")).toBeNull()
  })
})
