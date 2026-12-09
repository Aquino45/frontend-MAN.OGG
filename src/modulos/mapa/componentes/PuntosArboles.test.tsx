import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { ArbolFeature } from '@/api/cliente'
import {
  ESTRELLA_CONTORNO,
  ESTRELLA_LADO_GRILLA,
  MAPA_ESCALA_ESTRELLA,
  MAPA_PASOS_CASCADA,
} from '@/config/constantes'
import { arbolesSector1Mock } from '@/mocks'
import { arbolesDeVariasEspecies, ESPECIE_MOLLE } from '../lib/arbolesDePrueba'
import { PuntosArboles } from './PuntosArboles'

const ARBOLES = arbolesSector1Mock.features
const RADIO = 6
const VARIAS = arbolesDeVariasEspecies()
const NOMBRE_MOLLE_1 = 'T-M1, Molle. Especie seleccionada'

function dibujar(
  arboles: readonly ArbolFeature[] = ARBOLES,
  acciones: {
    onResaltar?: (codigo: string | null) => void
    onAbrir?: (codigo: string) => void
  } = {},
  codigoResaltado: string | null = null,
  sectorId = 1,
  claveEspecie: string | null = null,
) {
  return render(
    <svg>
      <PuntosArboles
        sectorId={sectorId}
        arboles={arboles}
        proyectarPosicion={([lon, lat]) => ({ x: lon, y: -lat })}
        radio={RADIO}
        codigoResaltado={codigoResaltado}
        claveEspecie={claveEspecie}
        onResaltar={acciones.onResaltar ?? (() => {})}
        onAbrir={acciones.onAbrir ?? (() => {})}
      />
    </svg>,
  )
}

describe('PuntosArboles', () => {
  it('dibuja un punto por árbol con ubicación, enfocable y con su nombre accesible', () => {
    dibujar()
    expect(screen.getAllByRole('button')).toHaveLength(ARBOLES.length)
    const molle = screen.getByRole('button', { name: 'S01-A001, Molle' })
    expect(molle).toHaveAttribute('tabindex', '0')
    expect(molle).toHaveAttribute('r', String(RADIO))
    expect(screen.getByRole('button', { name: 'S01-A015, especie sin dato' })).toBeInTheDocument()
  })

  it('un árbol sin ubicación no se dibuja', () => {
    dibujar([{ ...ARBOLES[0], geometry: null }, ARBOLES[1]])
    expect(screen.getAllByRole('button')).toHaveLength(1)
  })

  it('se abre con click, Enter y Espacio, y no con otras teclas', () => {
    const alAbrir = vi.fn()
    dibujar(ARBOLES, { onAbrir: alAbrir })
    const molle = screen.getByRole('button', { name: 'S01-A001, Molle' })
    fireEvent.click(molle)
    fireEvent.keyDown(molle, { key: 'Enter' })
    fireEvent.keyDown(molle, { key: ' ' })
    expect(alAbrir).toHaveBeenCalledTimes(3)
    fireEvent.keyDown(molle, { key: 'a' })
    expect(alAbrir).toHaveBeenCalledTimes(3)
  })

  it('hover y foco resaltan el árbol y salir lo quita', () => {
    const alResaltar = vi.fn()
    dibujar(ARBOLES, { onResaltar: alResaltar })
    const molle = screen.getByRole('button', { name: 'S01-A001, Molle' })
    fireEvent.pointerEnter(molle)
    expect(alResaltar).toHaveBeenLastCalledWith('S01-A001')
    fireEvent.pointerLeave(molle)
    expect(alResaltar).toHaveBeenLastCalledWith(null)
    fireEvent.focus(molle)
    expect(alResaltar).toHaveBeenLastCalledWith('S01-A001')
  })

  it('marca el punto del árbol resaltado', () => {
    const { container } = dibujar(ARBOLES, {}, 'S01-A012')
    expect(container.querySelectorAll('.punto-arbol--resaltado')).toHaveLength(1)
  })

  it('el destacado de la API ya no se dibuja como estrella', () => {
    const { container } = dibujar()
    expect(ARBOLES.some((arbol) => arbol.properties.destacado)).toBe(true)
    expect(container.querySelectorAll('.punto-arbol--especie')).toHaveLength(0)
    expect(container.querySelectorAll('path')).toHaveLength(0)
    expect(screen.getByRole('button', { name: 'S01-A012, Huarango' }).tagName.toLowerCase()).toBe(
      'circle',
    )
  })

  describe('especie seleccionada', () => {
    const elegida = () => dibujar(VARIAS, {}, null, 910, ESPECIE_MOLLE.clave)

    it('los árboles de esa especie con ubicación son estrellas y los demás, círculos', () => {
      const { container } = elegida()
      const estrellas = container.querySelectorAll('.punto-arbol--especie')
      expect([...estrellas].map((e) => e.getAttribute('data-codigo')).sort()).toEqual([
        'T-M1',
        'T-M2',
      ])
      for (const estrella of estrellas) {
        expect(estrella.tagName.toLowerCase()).toBe('g')
        expect(estrella.querySelector('path')).toHaveAttribute('d', ESTRELLA_CONTORNO)
      }
      const huarango = screen.getByRole('button', { name: 'T-H1, Huarango' })
      expect(huarango.tagName.toLowerCase()).toBe('circle')
      expect(huarango).not.toHaveClass('punto-arbol--especie')
    })

    it('la estrella dice por texto que es de la especie seleccionada', () => {
      elegida()
      expect(screen.getByRole('button', { name: NOMBRE_MOLLE_1 })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'T-H1, Huarango' })).toBeInTheDocument()
    })

    it('la estrella es más grande que el punto normal', () => {
      elegida()
      const lado = RADIO * 2 * MAPA_ESCALA_ESTRELLA
      const escala = lado / ESTRELLA_LADO_GRILLA
      expect(
        screen.getByRole('button', { name: NOMBRE_MOLLE_1 }).querySelector('path'),
      ).toHaveAttribute('transform', expect.stringContaining(`scale(${escala})`))
      expect(lado).toBeGreaterThan(RADIO * 2)
    })

    it('las estrellas se dibujan por encima de los demás puntos y conservan código y teclado', () => {
      const { container } = elegida()
      const puntos = [...container.querySelectorAll('.punto-arbol')]
      expect(
        puntos.slice(-2).every((punto) => punto.classList.contains('punto-arbol--especie')),
      ).toBe(true)
      expect(puntos.at(-1)).toHaveAttribute('tabindex', '0')
      expect(puntos.at(-1)).toHaveAttribute('role', 'button')
    })

    it('la estrella se abre y se resalta igual que un punto normal', () => {
      const alAbrir = vi.fn()
      const alResaltar = vi.fn()
      dibujar(VARIAS, { onAbrir: alAbrir, onResaltar: alResaltar }, null, 911, ESPECIE_MOLLE.clave)
      const estrella = screen.getByRole('button', { name: NOMBRE_MOLLE_1 })
      fireEvent.click(estrella)
      fireEvent.keyDown(estrella, { key: 'Enter' })
      expect(alAbrir).toHaveBeenCalledTimes(2)
      fireEvent.focus(estrella)
      expect(alResaltar).toHaveBeenLastCalledWith('T-M1')
      fireEvent.blur(estrella)
      expect(alResaltar).toHaveBeenLastCalledWith(null)
    })

    it('al cambiar de especie el resaltado pasa a la nueva, y sin especie se quita', () => {
      const { container, rerender } = dibujar(VARIAS, {}, null, 912, ESPECIE_MOLLE.clave)
      const codigos = () =>
        [...container.querySelectorAll('.punto-arbol--especie')]
          .map((e) => e.getAttribute('data-codigo'))
          .sort()
      expect(codigos()).toEqual(['T-M1', 'T-M2'])
      const propiedades = {
        sectorId: 912,
        arboles: VARIAS,
        proyectarPosicion: ([lon, lat]: readonly [number, number]) => ({ x: lon, y: -lat }),
        radio: RADIO,
        codigoResaltado: null,
        onResaltar: () => {},
        onAbrir: () => {},
      }
      rerender(
        <svg>
          <PuntosArboles {...propiedades} claveEspecie="prosopis pallida" />
        </svg>,
      )
      expect(codigos()).toEqual(['T-H1', 'T-H2'])
      rerender(
        <svg>
          <PuntosArboles {...propiedades} claveEspecie={null} />
        </svg>,
      )
      expect(codigos()).toEqual([])
    })

    it('una estrella resaltada desde la lista lleva las dos clases', () => {
      dibujar(VARIAS, {}, 'T-M1', 913, ESPECIE_MOLLE.clave)
      expect(screen.getByRole('button', { name: NOMBRE_MOLLE_1 })).toHaveClass(
        'punto-arbol--especie',
        'punto-arbol--resaltado',
      )
    })
  })
})

describe('cascada de puntos', () => {
  it('la primera vez que se entra a un sector los puntos llegan en cascada; la segunda, ya están', () => {
    const cascadas = (contenedor: HTMLElement) =>
      new Set(
        [...contenedor.querySelectorAll('.punto-arbol')].map((punto) =>
          punto.getAttribute('data-cascada'),
        ),
      )
    const primera = dibujar(ARBOLES, {}, null, 901)
    expect(cascadas(primera.container)).toEqual(new Set(['true']))
    primera.unmount()
    const segunda = dibujar(ARBOLES, {}, null, 901)
    expect(cascadas(segunda.container)).toEqual(new Set(['false']))
  })

  it('el escalonado tiene un tope de pasos', () => {
    const base = ARBOLES.find((arbol) => arbol.geometry !== null) as ArbolFeature
    const muchos = Array.from({ length: 20 }, (_, i) => ({
      ...base,
      properties: { ...base.properties, codigo: `B-${i}` },
    }))
    const { container } = dibujar(muchos, {}, null, 902)
    const indices = [...container.querySelectorAll<SVGElement>('.punto-arbol')].map((punto) =>
      Number(punto.style.getPropertyValue('--indice')),
    )
    expect(Math.max(...indices)).toBe(MAPA_PASOS_CASCADA)
  })
})
