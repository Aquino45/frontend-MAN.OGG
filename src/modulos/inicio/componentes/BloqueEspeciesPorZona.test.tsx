import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import {
  ID_TITULO_ESPECIES,
  PARAMETROS_URL,
  RUTAS,
  TEXTOS_CARTILLA,
  TEXTOS_ESTADOS,
  TEXTOS_INICIO,
} from '@/config/constantes'
import type { ZonaConEspecies } from '@/compartido/especiesPorZona'
import { BloqueEspeciesPorZona } from './BloqueEspeciesPorZona'

const ZONAS: ZonaConEspecies[] = [
  {
    sectorId: 1,
    nombreSector: 'Sector 1',
    deCampo: [
      {
        clave: 'schinus molle',
        nombreComun: 'Molle',
        nombreCientifico: 'Schinus molle',
        cantidad: 4,
      },
    ],
    deEjemplo: [
      { clave: 'ficus', nombreComun: 'Ficus', nombreCientifico: 'Ficus benjamina', cantidad: 1 },
    ],
  },
  {
    sectorId: 2,
    nombreSector: 'Sector 2',
    deCampo: [],
    deEjemplo: [{ clave: 'tara', nombreComun: 'Tara', nombreCientifico: null, cantidad: 2 }],
  },
]

function verBloque(
  propiedades: Partial<Parameters<typeof BloqueEspeciesPorZona>[0]> = {},
  alReintentar = vi.fn(),
) {
  return render(
    <MemoryRouter>
      <BloqueEspeciesPorZona
        estado="listo"
        zonas={ZONAS}
        onReintentar={alReintentar}
        {...propiedades}
      />
    </MemoryRouter>,
  )
}

describe('BloqueEspeciesPorZona', () => {
  it('el título es un h2 con el id al que apunta la portada, y no se llama «destacados»', () => {
    verBloque()
    const titulo = screen.getByRole('heading', { level: 2 })
    expect(titulo).toHaveTextContent(TEXTOS_INICIO.tituloEspecies)
    expect(titulo).toHaveAttribute('id', ID_TITULO_ESPECIES)
    expect(screen.queryByText(/destacad/i)).not.toBeInTheDocument()
  })

  it('una tarjeta por zona, con un h3 y sus especies con nombre, científico y ejemplares', () => {
    verBloque()
    const tarjetas = screen.getAllByRole('listitem', { name: /^Sector \d/ })
    expect(tarjetas).toHaveLength(2)
    expect(within(tarjetas[0]).getByRole('heading', { level: 3 })).toHaveTextContent('Sector 1')
    expect(within(tarjetas[0]).getByText('Molle')).toBeInTheDocument()
    expect(within(tarjetas[0]).getByText('Schinus molle')).toBeInTheDocument()
    expect(within(tarjetas[0]).getByText(`4 ${TEXTOS_INICIO.especies.ejemplares}`)).toBeVisible()
    expect(within(tarjetas[0]).getByText(`1 ${TEXTOS_INICIO.especies.ejemplar}`)).toBeVisible()
  })

  it('los de ejemplo van en su propio grupo, siempre con «Dato de ejemplo»; los de campo no', () => {
    verBloque()
    const tarjeta = screen.getAllByRole('listitem', { name: /^Sector \d/ })[0]
    const campo = within(tarjeta).getByRole('group', { name: TEXTOS_INICIO.especies.deCampo })
    const ejemplo = within(tarjeta).getByRole('group', { name: TEXTOS_INICIO.especies.deEjemplo })
    expect(within(campo).getByText('Molle')).toBeInTheDocument()
    expect(within(campo).queryByText('Ficus')).not.toBeInTheDocument()
    expect(within(campo).queryByText(TEXTOS_CARTILLA.selloDemo)).not.toBeInTheDocument()
    expect(within(ejemplo).getByText('Ficus')).toBeInTheDocument()
    expect(within(ejemplo).getByText(TEXTOS_CARTILLA.selloDemo)).toBeInTheDocument()
  })

  it('una zona solo con ejemplos no inventa el grupo de campo', () => {
    verBloque()
    const tarjeta = screen.getAllByRole('listitem', { name: /^Sector \d/ })[1]
    expect(
      within(tarjeta).queryByRole('group', { name: TEXTOS_INICIO.especies.deCampo }),
    ).not.toBeInTheDocument()
    expect(within(tarjeta).getByText('Tara')).toBeInTheDocument()
  })

  it('el único enlace de cada zona va al mapa de su sector, nunca a un árbol', () => {
    verBloque()
    const enlaces = screen.getAllByRole('link')
    expect(enlaces).toHaveLength(2)
    enlaces.forEach((enlace, indice) => {
      const consulta = new URLSearchParams({ [PARAMETROS_URL.sector]: String(indice + 1) })
      expect(enlace).toHaveAttribute('href', `${RUTAS.mapa}?${consulta.toString()}`)
      expect(enlace.getAttribute('href')).not.toContain(PARAMETROS_URL.arbol)
      expect(enlace).toHaveAccessibleName(new RegExp(`Sector ${indice + 1}`))
    })
  })

  it('cargando: esqueleto sin dígitos', () => {
    verBloque({ estado: 'cargando', zonas: [] })
    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('region').textContent).not.toMatch(/\d/)
  })

  it('vacío: dice que aún no hay especies, sin acciones', () => {
    verBloque({ zonas: [] })
    expect(screen.getByText(TEXTOS_INICIO.sinEspecies)).toBeVisible()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('error: mensaje y Reintentar; el título sigue', () => {
    const alReintentar = vi.fn()
    verBloque({ estado: 'error', zonas: [] }, alReintentar)
    expect(screen.getByRole('alert')).toHaveTextContent(TEXTOS_INICIO.errorEspecies)
    fireEvent.click(screen.getByRole('button', { name: TEXTOS_ESTADOS.reintentar }))
    expect(alReintentar).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('heading', { level: 2 })).toHaveAttribute('id', ID_TITULO_ESPECIES)
  })
})
