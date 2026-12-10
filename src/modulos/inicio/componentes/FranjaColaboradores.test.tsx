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
  it('es una región con título breve «Con el respaldo de»', () => {
    ver()
    expect(franja()).toBeInTheDocument()
    expect(
      within(franja()).getByRole('heading', { level: 2, name: 'Con el respaldo de' }),
    ).toBeInTheDocument()
  })

  it('muestra los 5 niveles con sus subtítulos, en el orden de los datos (el mismo componente)', () => {
    ver()
    const subtitulos = within(franja())
      .getAllByRole('heading', { level: 3 })
      .map((h) => h.textContent)
    expect(subtitulos).toEqual(NIVELES_INSTITUCIONALES.map((nivel) => nivel.titulo))
    for (const institucion of INSTITUCIONES.filter((otra) => otra.nivel !== 'operaciones')) {
      expect(within(franja()).getAllByAltText(institucion.nombre)).toHaveLength(2)
    }
  })

  it('«Operaciones» sigue siendo tarjeta de texto «Provisional», sin inventar logo', () => {
    ver()
    const operaciones = within(franja()).getByRole('region', { name: 'Operaciones' })
    expect(operaciones.querySelector('img')).toBeNull()
    expect(within(operaciones).getByText(TEXTOS_COLABORADORES.provisional)).toBeInTheDocument()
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
