import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TEXTOS_BLOQUES_CIFRAS as T } from '@/config/tablero'
import { BarrasApiladas } from './BarrasApiladas'
import { BarrasHorizontales } from './BarrasHorizontales'
import { DonaProporcion, LeyendaEstados } from './DonaProporcion'
import { RangoAltura } from './RangoAltura'

const estilos = (raiz: ParentNode, selector: string) =>
  [...raiz.querySelectorAll<HTMLElement>(selector)].map((nodo) => nodo.style)

describe('BarrasHorizontales', () => {
  it('cada fila escribe su etiqueta, su valor y su ícono; la barra va en proporción', () => {
    const { container } = render(
      <BarrasHorizontales
        filas={[
          { clave: 'a', etiqueta: 'Molle', valor: 20, texto: '20 árboles', icono: <i /> },
          { clave: 'b', etiqueta: 'Palma', valor: 5, texto: '5 árboles' },
        ]}
      />,
    )
    const filas = container.querySelectorAll('.cifras-grafico__fila')
    expect(filas[0]).toHaveTextContent('Molle')
    expect(filas[0]).toHaveTextContent('20 árboles')
    expect(filas[0].querySelector('i')).not.toBeNull()
    expect(
      estilos(container, '.cifras-grafico__relleno').map((estilo) => estilo.inlineSize),
    ).toEqual(['100%', '25%'])
  })
})

describe('BarrasApiladas', () => {
  it('separa vivos y muertos sobre el total más grande y escribe el texto de la fila', () => {
    const { container } = render(
      <BarrasApiladas
        filas={[
          { clave: '1', etiqueta: 'Sector 1', vivos: 6, muertos: 4, texto: '10 árboles' },
          { clave: '2', etiqueta: 'Sector 2', vivos: 5, muertos: 0, texto: '5 árboles' },
        ]}
      />,
    )
    const anchos = (tramo: string) =>
      estilos(container, `.cifras-grafico__tramo--${tramo}`).map((estilo) => estilo.inlineSize)
    expect(anchos('vivos')).toEqual(['60%', '50%'])
    expect(anchos('muertos')).toEqual(['40%', '0%'])
    expect(container).toHaveTextContent('10 árboles')
  })
})

describe('DonaProporcion', () => {
  it('dibuja los dos arcos en proporción y los muertos llevan trama, no solo color', () => {
    const { container } = render(<DonaProporcion vivos={3} muertos={1} />)
    const vivos = container.querySelector('.cifras-dona__arco--vivos')
    const muertos = container.querySelector('.cifras-dona__arco--muertos')
    expect(vivos).toHaveAttribute('stroke-dasharray', '75 25')
    expect(muertos).toHaveAttribute('stroke-dasharray', '25 75')
    expect(muertos?.getAttribute('stroke')).toMatch(/^url\(#/)
    expect(container.querySelector('pattern')).not.toBeNull()
  })

  it('la leyenda escribe cuántos y qué porcentaje de cada uno', () => {
    const { container } = render(<LeyendaEstados cifras={{ vivos: 3, muertos: 1 }} />)
    expect(container).toHaveTextContent(`${T.proporcion.vivos}: 3 (75 %)`)
    expect(container).toHaveTextContent(`${T.proporcion.muertos}: 1 (25 %)`)
    expect(container).not.toHaveTextContent(T.proporcion.enRevision)
  })

  it('los en revisión son un tercer arco con su propia trama, a continuación de los otros', () => {
    const { container } = render(<DonaProporcion vivos={2} muertos={1} enRevision={1} />)
    const revision = container.querySelector('.cifras-dona__arco--revision')
    expect(revision).toHaveAttribute('stroke-dasharray', '25 75')
    expect(revision).toHaveAttribute('stroke-dashoffset', '-50')
    const muertos = container.querySelector('.cifras-dona__arco--muertos')
    expect(revision?.getAttribute('stroke')).toMatch(/^url\(#/)
    expect(revision?.getAttribute('stroke')).not.toBe(muertos?.getAttribute('stroke'))
    expect(container.querySelectorAll('pattern')).toHaveLength(2)
  })

  it('la leyenda incluye los en revisión cuando se le pasan, también si son 0', () => {
    const { container } = render(
      <LeyendaEstados cifras={{ vivos: 3, muertos: 1, enRevision: 0 }} />,
    )
    expect(container).toHaveTextContent(`${T.proporcion.enRevision}: 0 (0 %)`)
  })
})

describe('RangoAltura', () => {
  it('pone la línea del mínimo al máximo y el punto en el promedio', () => {
    const { container } = render(
      <RangoAltura
        filas={[
          { clave: 'a', etiqueta: 'Molle', minimo: 5, promedio: 8, maximo: 10, texto: '8.0 m' },
          {
            clave: 'b',
            etiqueta: 'Huarango',
            minimo: null,
            promedio: null,
            maximo: null,
            texto: T.sinDato,
          },
        ]}
      />,
    )
    const [linea] = estilos(container, '.cifras-rango__linea')
    expect([linea.insetInlineStart, linea.inlineSize]).toEqual(['50%', '50%'])
    expect(estilos(container, '.cifras-rango__punto')[0].insetInlineStart).toBe('80%')
    // La especie sin medidas no dibuja línea ni punto, pero lo dice con texto
    expect(container.querySelectorAll('.cifras-rango__punto')).toHaveLength(1)
    expect(container).toHaveTextContent(T.sinDato)
  })
})
