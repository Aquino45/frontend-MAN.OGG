import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TEXTOS_CONTEOS } from '@/config/constantes'
import { LineasDeConteo } from './LineasDeConteo'

const CONTEO = { vivos: 57, vivosPublicados: 1, sinUbicar: 56, muertos: 45, enRevision: 2 }

describe('LineasDeConteo', () => {
  it('es una lista con vivos, muertos y en revisión, en ese orden', () => {
    render(<LineasDeConteo conteo={CONTEO} />)
    const lista = screen.getByRole('list', { name: TEXTOS_CONTEOS.grupo })
    expect(
      within(lista)
        .getAllByRole('listitem')
        .map((i) => i.textContent),
    ).toEqual(['57 vivos (de ellos 56 sin ubicar)', '45 muertos', '2 en revisión'])
  })

  it('sin árboles en revisión esa línea no sale, pero «0 muertos» sí', () => {
    render(<LineasDeConteo conteo={{ ...CONTEO, enRevision: 0, muertos: 0 }} />)
    expect(screen.queryByText(/en revisión/)).toBeNull()
    expect(screen.getByText('0 muertos')).toBeInTheDocument()
  })
})
