import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EsqueletoMapa } from './EsqueletoMapa'

const SILUETA = { ancho: 1000, alto: 800, trazados: ['M0,0L10,0L10,10Z', 'M20,20L30,20L30,30Z'] }
const FRASE = 'Contando árboles…'

function simularMovimientoReducido(reducido: boolean) {
  vi.stubGlobal('matchMedia', (consulta: string) => ({
    matches: reducido,
    media: consulta,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

describe('EsqueletoMapa', () => {
  beforeEach(() => simularMovimientoReducido(false))
  afterEach(() => vi.unstubAllGlobals())

  it('dibuja la silueta de cada sector y la frase de carga a la vista', () => {
    const { container } = render(
      <EsqueletoMapa etiqueta={FRASE} silueta={SILUETA} fase="esqueleto" />,
    )
    const sectores = container.querySelectorAll('.esqueleto-mapa__sector')
    expect([...sectores].map((sector) => sector.getAttribute('d'))).toEqual(SILUETA.trazados)
    expect(container.querySelector('svg')).toHaveAttribute('viewBox', '0 0 1000 800')
    const estado = screen.getByRole('status')
    expect(estado).toHaveTextContent(FRASE)
    expect(estado).not.toHaveClass('solo-lectores')
  })

  it('el dibujo es decorativo: lo que se anuncia es la frase', () => {
    const { container } = render(
      <EsqueletoMapa etiqueta={FRASE} silueta={SILUETA} fase="esqueleto" />,
    )
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('sin silueta conocida muestra un marco neutro, con la misma frase', () => {
    const { container } = render(<EsqueletoMapa etiqueta={FRASE} silueta={null} fase="esqueleto" />)
    expect(container.querySelector('.esqueleto-mapa__sector')).toBeNull()
    expect(container.querySelector('.esqueleto-mapa__marco')).not.toBeNull()
    expect(screen.getByRole('status')).toHaveTextContent(FRASE)
  })

  it('un brillo recorre la silueta', () => {
    const { container } = render(
      <EsqueletoMapa etiqueta={FRASE} silueta={SILUETA} fase="esqueleto" />,
    )
    expect(container.querySelector('.esqueleto-mapa__brillo')).not.toBeNull()
  })

  it.each([
    ['con silueta', SILUETA],
    ['con el marco neutro', null],
  ])(
    'con «reducir movimiento» %s no hay brillo: solo la forma quieta y el texto',
    (_caso, silueta) => {
      simularMovimientoReducido(true)
      const { container } = render(
        <EsqueletoMapa etiqueta={FRASE} silueta={silueta} fase="esqueleto" />,
      )
      expect(container.querySelector('.esqueleto-mapa__brillo')).toBeNull()
      expect(screen.getByRole('status')).toHaveTextContent(FRASE)
    },
  )

  it('durante la espera reserva su lugar pero no anuncia nada', () => {
    const { container } = render(<EsqueletoMapa etiqueta={FRASE} silueta={SILUETA} fase="espera" />)
    expect(container.querySelector('.esqueleto-mapa')).toHaveAttribute('data-fase', 'espera')
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('solo se anuncia mientras se ve: en la espera y al irse queda fuera del árbol accesible', () => {
    const { container, rerender } = render(
      <EsqueletoMapa etiqueta={FRASE} silueta={SILUETA} fase="esqueleto" />,
    )
    expect(container.querySelector('.esqueleto-mapa')).not.toHaveAttribute('aria-hidden')
    rerender(<EsqueletoMapa etiqueta={FRASE} silueta={SILUETA} fase="saliendo" />)
    expect(container.querySelector('.esqueleto-mapa')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('al irse lleva la marca del fundido', () => {
    const { container } = render(
      <EsqueletoMapa etiqueta={FRASE} silueta={SILUETA} fase="saliendo" />,
    )
    expect(container.querySelector('.esqueleto-mapa')).toHaveAttribute('data-fase', 'saliendo')
  })
})
