import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TEXTOS_CONTEOS } from '@/config/constantes'
import { LineasDeConteo } from './LineasDeConteo'

const CONTEO = { vivos: 57, vivosPublicados: 1, sinUbicar: 56, muertos: 45, enRevision: 2 }

const lineas = () =>
  within(screen.getByRole('list', { name: TEXTOS_CONTEOS.grupo }))
    .getAllByRole('listitem')
    .map((i) => i.textContent)

describe('LineasDeConteo', () => {
  it('una sola línea «N árboles (N muertos)» con el total = vivos + muertos, y «N en revisión» aparte', () => {
    render(<LineasDeConteo conteo={CONTEO} />)
    expect(lineas()).toEqual(['102 árboles (45 muertos)', '2 en revisión'])
  })

  it('sin muertos: «N árboles» sin paréntesis; sin en revisión esa línea no sale', () => {
    render(<LineasDeConteo conteo={{ ...CONTEO, enRevision: 0, muertos: 0 }} />)
    expect(lineas()).toEqual(['57 árboles'])
    expect(screen.queryByText(/en revisión|muert/)).toBeNull()
  })

  it('singular: «1 árbol (1 muerto)»', () => {
    render(<LineasDeConteo conteo={{ ...CONTEO, vivos: 0, muertos: 1, enRevision: 0 }} />)
    expect(lineas()).toEqual(['1 árbol (1 muerto)'])
  })

  it('nunca muestra «sin ubicar» ni «vivos», aunque el conteo traiga el dato', () => {
    const { container } = render(<LineasDeConteo conteo={CONTEO} />)
    expect(container).not.toHaveTextContent(/ubicar|vivo/i)
  })
})
