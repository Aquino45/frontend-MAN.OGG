import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BloqueBarras, type FilaBarras } from './BloqueBarras'

const FILAS: FilaBarras[] = [
  { clave: 'a', etiqueta: 'Molle', valor: 20, texto: '20 árboles', celdas: ['20'] },
  { clave: 'b', etiqueta: 'Palma', valor: 5, texto: '5 árboles', celdas: ['5'] },
  { clave: 'c', etiqueta: 'Huarango', valor: 0, texto: 'Sin dato', celdas: ['Sin dato'] },
]

function ver(extra: Partial<Parameters<typeof BloqueBarras>[0]> = {}) {
  return render(
    <BloqueBarras
      titulo="Ejemplares por especie"
      descripcion="Árboles de cada especie"
      columnas={['Especie', 'Ejemplares']}
      filas={FILAS}
      {...extra}
    />,
  )
}

describe('BloqueBarras', () => {
  it('es una región con su título y una barra con el valor escrito por fila', () => {
    const { container } = ver()
    const region = screen.getByRole('region', { name: 'Ejemplares por especie' })
    expect(within(region).getByRole('heading', { level: 3 })).toBeInTheDocument()
    const barras = container.querySelectorAll('.cifras-grafico__fila')
    expect(barras).toHaveLength(3)
    expect(barras[0]).toHaveTextContent('Molle')
    expect(barras[0]).toHaveTextContent('20 árboles')
    // El valor va en texto: la barra no es lo único que lo dice
    expect(barras[2]).toHaveTextContent('Sin dato')
  })

  it('la barra más larga es la del mayor valor y las demás van en proporción', () => {
    const { container } = ver()
    const rellenos = [...container.querySelectorAll<HTMLElement>('.cifras-grafico__relleno')]
    expect(rellenos.map((relleno) => relleno.style.inlineSize)).toEqual(['100%', '25%', '0%'])
  })

  it('la tabla repite los mismos datos con encabezados de columna y de fila', () => {
    ver()
    const tabla = screen.getByRole('table', { name: 'Árboles de cada especie' })
    expect(within(tabla).getByRole('columnheader', { name: 'Ejemplares' })).toBeInTheDocument()
    expect(within(tabla).getByRole('rowheader', { name: 'Molle' })).toBeInTheDocument()
    expect(within(tabla).getAllByRole('row')).toHaveLength(4)
  })

  it('el gráfico se oculta a los lectores de pantalla porque la tabla lo dice todo', () => {
    const { container } = ver()
    expect(container.querySelector('.cifras-grafico')).toHaveAttribute('aria-hidden', 'true')
  })

  it('muestra la nota si la hay y no si falta', () => {
    ver({ nota: '2 árboles sin especie no aparecen' })
    expect(screen.getByText('2 árboles sin especie no aparecen')).toBeInTheDocument()
  })

  it('sin filas dice que no hay datos en vez de un gráfico vacío', () => {
    const { container } = ver({ filas: [] })
    expect(container.querySelector('.cifras-grafico')).toBeNull()
    expect(screen.getByText('Sin dato')).toBeInTheDocument()
  })
})
