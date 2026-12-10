import { render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { TEXTOS_BLOQUES_CIFRAS as T } from '@/config/tablero'
import { MarcoGrafico } from './MarcoGrafico'

const FILAS = [
  { clave: 'a', etiqueta: 'Molle', celdas: ['20'] },
  { clave: 'b', etiqueta: 'Palma', celdas: ['5'] },
]

function ver(extra: Partial<Parameters<typeof MarcoGrafico>[0]> = {}) {
  return render(
    <MarcoGrafico
      titulo="Árboles por especie"
      alternativa="Molle es la mayor"
      descripcion="Árboles de cada especie"
      columnas={['Especie', 'Árboles']}
      filas={FILAS}
      {...extra}
    >
      <span>dibujo</span>
    </MarcoGrafico>,
  )
}

describe('MarcoGrafico', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('es una región con título y el gráfico es una imagen con texto alternativo', () => {
    ver()
    const region = screen.getByRole('region', { name: 'Árboles por especie' })
    expect(within(region).getByRole('heading', { level: 3 })).toBeInTheDocument()
    expect(within(region).getByRole('img', { name: 'Molle es la mayor' })).toBeInTheDocument()
  })

  it('el título puede ser de nivel 2', () => {
    ver({ nivel: 2 })
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument()
  })

  it('la tabla equivalente va en un desplegable cerrado «Ver datos en tabla»', () => {
    const { container } = ver()
    const detalle = container.querySelector('details')
    expect(detalle).not.toBeNull()
    expect(detalle).not.toHaveAttribute('open')
    expect(detalle?.querySelector('summary')).toHaveTextContent(T.verTabla)
    const tabla = within(detalle as HTMLElement).getByRole('table', { hidden: true })
    expect(within(tabla).getAllByRole('row', { hidden: true })).toHaveLength(3)
    expect(tabla).toHaveTextContent('Árboles de cada especie')
  })

  it('muestra la leyenda y la nota fuera de la imagen', () => {
    ver({ leyenda: <p>Leyenda</p>, nota: '2 árboles sin especie no aparecen' })
    const imagen = screen.getByRole('img')
    expect(imagen).not.toContainElement(screen.getByText('Leyenda'))
    expect(imagen).not.toContainElement(screen.getByText('2 árboles sin especie no aparecen'))
  })

  it('sin filas dice que no hay datos en vez de un gráfico vacío', () => {
    ver({ filas: [] })
    expect(screen.queryByRole('img')).toBeNull()
    expect(screen.getByText(T.sinDato)).toBeInTheDocument()
  })

  it('entra al verse en pantalla; sin observador ya está visible', () => {
    const { unmount } = ver()
    expect(screen.getByRole('region', { name: 'Árboles por especie' })).toHaveAttribute(
      'data-visible',
      'true',
    )
    unmount()
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe() {}
        disconnect() {}
      },
    )
    ver()
    expect(screen.getByRole('region', { name: 'Árboles por especie' })).toHaveAttribute(
      'data-visible',
      'false',
    )
  })
})
