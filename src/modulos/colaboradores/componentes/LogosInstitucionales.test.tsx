import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  INSTITUCIONES,
  NIVELES_INSTITUCIONALES,
  type Institucion,
  type NivelInstitucional,
} from '@/config/colaboradores'
import { TEXTOS_COLABORADORES } from '@/config/constantes'
import { LogosInstitucionales } from './LogosInstitucionales'

const NIVELES: NivelInstitucional[] = [
  { id: 'a', titulo: 'Nivel A', provisional: false },
  { id: 'vacio', titulo: 'Nivel sin logos', provisional: false },
  { id: 'b', titulo: 'Nivel B', provisional: false },
]
const LISTA: Institucion[] = [
  { nombre: 'Zeta', logo: 'upeu', enlace: 'https://zeta.example.org/', nivel: 'a' },
  { nombre: 'Sin logo', logo: 'no-existe', enlace: null, nivel: 'b', provisional: true },
]

describe('LogosInstitucionales', () => {
  it('con los datos de config muestra los 5 niveles con su subtítulo, en su orden', () => {
    render(<LogosInstitucionales />)
    const subtitulos = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(subtitulos).toEqual(NIVELES_INSTITUCIONALES.map((nivel) => nivel.titulo))
    expect(subtitulos).toEqual([
      'Universidad',
      'Operaciones',
      'Sostenibilidad',
      'Facultad',
      'Escuela',
    ])
  })

  it('cada institución con logo sale con su texto alternativo (versión clara y oscura)', () => {
    render(<LogosInstitucionales />)
    for (const institucion of INSTITUCIONES.filter((otra) => otra.nivel !== 'operaciones')) {
      expect(screen.getAllByAltText(institucion.nombre)).toHaveLength(2)
    }
  })

  it('«Operaciones»: tarjeta de texto con «Provisional», sin imagen ni enlace', () => {
    render(<LogosInstitucionales />)
    const region = screen.getByRole('region', { name: 'Operaciones' })
    expect(region.querySelector('img')).toBeNull()
    expect(within(region).queryByRole('link')).toBeNull()
    expect(within(region).getByText(TEXTOS_COLABORADORES.provisional)).toBeInTheDocument()
  })

  it('los datos pueden venir por props: un nivel sin instituciones no sale y una sin logo es tarjeta de texto', () => {
    render(<LogosInstitucionales niveles={NIVELES} instituciones={LISTA} />)
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Nivel A',
      'Nivel B',
    ])
    const nivelB = screen.getByRole('region', { name: 'Nivel B' })
    expect(within(nivelB).getByText('Sin logo')).toBeInTheDocument()
    expect(within(nivelB).getByText(TEXTOS_COLABORADORES.provisional)).toBeInTheDocument()
    const nivelA = screen.getByRole('region', { name: 'Nivel A' })
    expect(within(nivelA).queryByText(TEXTOS_COLABORADORES.provisional)).toBeNull()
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
})
