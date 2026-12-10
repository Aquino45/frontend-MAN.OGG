import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { INSTITUCIONES, NIVELES_INSTITUCIONALES } from '@/config/colaboradores'
import { RUTAS, TEXTOS_COLABORADORES } from '@/config/constantes'
import { FranjaColaboradores } from './FranjaColaboradores'

function ver() {
  return render(
    <MemoryRouter>
      <FranjaColaboradores />
    </MemoryRouter>,
  )
}

const franja = () => screen.getByRole('region', { name: TEXTOS_COLABORADORES.tituloFranja })

describe('FranjaColaboradores', () => {
  it('es una región con el título de sección «Colaboradores» (h2) y sin el rótulo «Con el respaldo de»', () => {
    ver()
    expect(franja()).toBeInTheDocument()
    expect(
      within(franja()).getByRole('heading', { level: 2, name: 'Colaboradores' }),
    ).toBeInTheDocument()
    expect(franja()).not.toHaveTextContent(/con el respaldo de/i)
  })

  it('los subtítulos de los niveles siguen siendo h3, bajo el h2', () => {
    ver()
    expect(
      within(franja())
        .getAllByRole('heading', { level: 3 })
        .map((h) => h.textContent),
    ).toEqual(['Universidad', 'Sostenibilidad', 'Facultad', 'Escuela Profesional'])
  })

  it('muestra los 4 niveles con sus subtítulos, en el orden de los datos (el mismo componente)', () => {
    ver()
    const subtitulos = within(franja())
      .getAllByRole('heading', { level: 3 })
      .map((h) => h.textContent)
    expect(subtitulos).toEqual(NIVELES_INSTITUCIONALES.map((nivel) => nivel.titulo))
    for (const institucion of INSTITUCIONES) {
      expect(within(franja()).getAllByAltText(institucion.nombre)).toHaveLength(2)
    }
  })

  it('no hay «Operaciones» ni marcas «Provisional» en la franja', () => {
    ver()
    expect(franja()).not.toHaveTextContent(/operaciones/i)
    expect(within(franja()).queryByText(TEXTOS_COLABORADORES.provisional)).toBeNull()
  })

  it('el enlace «Ver todos los colaboradores» lleva a /colaboradores', () => {
    ver()
    const enlace = within(franja()).getByRole('link', { name: TEXTOS_COLABORADORES.verTodos })
    expect(enlace).toHaveAttribute('href', RUTAS.colaboradores)
    expect(enlace).not.toHaveAttribute('target')
  })

  it('no repite el equipo, el pie ni la introducción de la página', () => {
    ver()
    expect(franja()).not.toHaveTextContent(TEXTOS_COLABORADORES.pie)
    expect(franja()).not.toHaveTextContent(TEXTOS_COLABORADORES.equipo)
    expect(franja()).not.toHaveTextContent(TEXTOS_COLABORADORES.introduccion)
    expect(screen.queryByRole('heading', { level: 1 })).toBeNull()
  })
})
