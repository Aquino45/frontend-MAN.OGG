import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  INSTITUCIONES,
  NIVELES_INSTITUCIONALES,
  type Institucion,
  type NivelInstitucional,
} from '@/config/colaboradores'
import { PIRAMIDE_ESCALONES, TEXTOS_COLABORADORES } from '@/config/constantes'
import { LogosInstitucionales } from './LogosInstitucionales'

const NIVELES: NivelInstitucional[] = [
  { id: 'a', titulo: 'Nivel A', provisional: false },
  { id: 'vacio', titulo: 'Nivel sin logos', provisional: false },
  { id: 'b', titulo: 'Nivel B', provisional: false },
]
const LISTA: Institucion[] = [
  { nombre: 'Zeta', logo: 'upeu', enlace: 'https://zeta.example.org/', nivel: 'a' },
  { nombre: 'Sin logo', logo: 'no-existe', enlace: null, nivel: 'b' },
]

describe('LogosInstitucionales', () => {
  it('con los datos de config muestra los 4 niveles con su subtítulo, en su orden', () => {
    render(<LogosInstitucionales />)
    const subtitulos = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(subtitulos).toEqual(NIVELES_INSTITUCIONALES.map((nivel) => nivel.titulo))
    expect(subtitulos).toEqual(['Universidad', 'Sostenibilidad', 'Facultad', 'Escuela'])
  })

  it('cada institución con logo sale con su texto alternativo (versión clara y oscura)', () => {
    render(<LogosInstitucionales />)
    for (const institucion of INSTITUCIONES) {
      expect(screen.getAllByAltText(institucion.nombre)).toHaveLength(2)
    }
  })

  it('los datos pueden venir por props: un nivel sin instituciones no sale y una sin logo es tarjeta de texto', () => {
    render(<LogosInstitucionales niveles={NIVELES} instituciones={LISTA} />)
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Nivel A',
      'Nivel B',
    ])
    const nivelB = screen.getByRole('region', { name: 'Nivel B' })
    expect(within(nivelB).getByText('Sin logo')).toBeInTheDocument()
    expect(nivelB.querySelector('img')).toBeNull()
    expect(within(nivelB).queryByText(TEXTOS_COLABORADORES.provisional)).toBeNull()
  })

  it('un logo con enlace abre en pestaña nueva con noopener', () => {
    render(<LogosInstitucionales niveles={NIVELES} instituciones={LISTA} />)
    const enlace = screen.getByRole('link', { name: /^Zeta/ })
    expect(enlace).toHaveAttribute('target', '_blank')
    expect(enlace.getAttribute('rel')).toMatch(/noopener/)
  })

  it('no trae equipo, pie ni introducción de la página', () => {
    const { container } = render(<LogosInstitucionales />)
    expect(container).not.toHaveTextContent(TEXTOS_COLABORADORES.pie)
    expect(container).not.toHaveTextContent(TEXTOS_COLABORADORES.nombrePorDefinir)
    expect(screen.queryByRole('heading', { level: 1 })).toBeNull()
  })

  describe('pirámide', () => {
    it('cada nivel es una fila en el orden de los datos, con data-escalon 1…4', () => {
      render(<LogosInstitucionales />)
      const regiones = screen.getAllByRole('region')
      expect(regiones.map((region) => region.getAttribute('data-escalon'))).toEqual([
        '1',
        '2',
        '3',
        '4',
      ])
      expect(regiones.map((region) => region.querySelector('h3')?.textContent)).toEqual(
        NIVELES_INSTITUCIONALES.map((nivel) => nivel.titulo),
      )
    })

    it('el subtítulo va antes de sus logos en el DOM (orden de lectura), no solo por posición', () => {
      render(<LogosInstitucionales />)
      for (const region of screen.getAllByRole('region')) {
        const subtitulo = region.querySelector('h3') as HTMLElement
        const logos = region.querySelector('ul') as HTMLElement
        expect(
          subtitulo.compareDocumentPosition(logos) & Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy()
      }
    })

    it('los logos de un mismo nivel van juntos en la misma fila (una sola lista)', () => {
      const dosLogos: Institucion[] = [
        { nombre: 'Uno', logo: 'upeu', enlace: null, nivel: 'a' },
        { nombre: 'Dos', logo: 'upeu', enlace: null, nivel: 'a' },
      ]
      render(<LogosInstitucionales niveles={NIVELES} instituciones={dosLogos} />)
      const nivelA = screen.getByRole('region', { name: 'Nivel A' })
      expect(nivelA.querySelectorAll('ul')).toHaveLength(1)
      expect(nivelA.querySelectorAll('li')).toHaveLength(2)
    })

    it('más niveles que escalones repiten el último, sin romper', () => {
      const muchos = Array.from({ length: PIRAMIDE_ESCALONES + 2 }, (_, indice) => ({
        id: `n${indice}`,
        titulo: `Nivel ${indice}`,
        provisional: false,
      }))
      const lista = muchos.map((nivel) => ({
        nombre: `Inst ${nivel.id}`,
        logo: 'no-existe',
        enlace: null,
        nivel: nivel.id,
      }))
      render(<LogosInstitucionales niveles={muchos} instituciones={lista} />)
      const escalones = screen.getAllByRole('region').map((r) => r.getAttribute('data-escalon'))
      expect(escalones.at(-1)).toBe(String(PIRAMIDE_ESCALONES))
      expect(escalones.at(-2)).toBe(String(PIRAMIDE_ESCALONES))
    })
  })
})
