import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TEXTOS_CARTILLA } from '@/config/constantes'
import { FotoEspecie } from './FotoEspecie'

const NOMBRES = { nombreComun: 'Molle', nombreCientifico: 'Schinus molle' }

describe('FotoEspecie', () => {
  it('sin foto muestra la ilustración pixel de la especie y «Foto pendiente»', () => {
    const { container } = render(<FotoEspecie foto={null} {...NOMBRES} />)
    expect(screen.getByText(TEXTOS_CARTILLA.fotoPendiente)).toBeInTheDocument()
    expect(container.querySelector('.sprite-arbol')).not.toBeNull()
    expect(container.querySelector('img')).toBeNull()
  })

  it('con foto la muestra con un texto alternativo que dice que es de un ejemplar', () => {
    render(
      <FotoEspecie foto={{ url: 'https://f.invalid/g.jpg', miniaturaUrl: null }} {...NOMBRES} />,
    )
    expect(
      screen.getByRole('img', { name: `${TEXTOS_CARTILLA.fotoDeEjemplar} Molle` }),
    ).toHaveAttribute('src', 'https://f.invalid/g.jpg')
  })

  it('con miniatura y foto completa muestra primero la miniatura y la completa la reemplaza al cargar', () => {
    const { container } = render(
      <FotoEspecie
        foto={{ url: 'https://f.invalid/g.jpg', miniaturaUrl: 'https://f.invalid/m.jpg' }}
        {...NOMBRES}
      />,
    )
    const imagenes = container.querySelectorAll('img')
    expect(imagenes).toHaveLength(2)
    const completa = imagenes[1]
    expect(completa).toHaveClass('foto-arbol__imagen--pendiente')
    fireEvent.load(completa)
    expect(completa).not.toHaveClass('foto-arbol__imagen--pendiente')
  })

  it('solo con miniatura usa la miniatura', () => {
    render(
      <FotoEspecie foto={{ url: null, miniaturaUrl: 'https://f.invalid/m.jpg' }} {...NOMBRES} />,
    )
    expect(screen.getByRole('img')).toHaveAttribute('src', 'https://f.invalid/m.jpg')
  })

  it('no lleva el chip de estado de un árbol', () => {
    const { container } = render(<FotoEspecie foto={null} {...NOMBRES} />)
    expect(container.querySelector('.chip-estado')).toBeNull()
  })
})

const COMPLETA = 'https://f.invalid/g.webp'
const MINIATURA = 'https://f.invalid/m.webp'
const FOTO = { url: COMPLETA, miniaturaUrl: MINIATURA }
const imagen = (contenedor: HTMLElement, src: string) =>
  contenedor.querySelector<HTMLImageElement>(`img[src="${src}"]`)!

function medidas(nodo: HTMLImageElement, ancho: number, alto: number) {
  Object.defineProperty(nodo, 'naturalWidth', { value: ancho })
  Object.defineProperty(nodo, 'naturalHeight', { value: alto })
}

describe('FotoEspecie: carga, fallos, crédito y encuadre', () => {
  it('las imágenes se cargan en diferido', () => {
    const { container } = render(<FotoEspecie foto={FOTO} {...NOMBRES} />)
    for (const nodo of container.querySelectorAll('img')) {
      expect(nodo).toHaveAttribute('loading', 'lazy')
      expect(nodo).toHaveAttribute('decoding', 'async')
    }
  })

  it('un solo texto alternativo aunque haya miniatura y foto', () => {
    render(<FotoEspecie foto={FOTO} {...NOMBRES} />)
    expect(screen.getAllByRole('img', { name: /Molle/ })).toHaveLength(1)
  })

  it('el crédito sale solo cuando hay foto', () => {
    const { rerender } = render(<FotoEspecie foto={FOTO} {...NOMBRES} />)
    expect(screen.getByText('Foto: Equipo del censo')).toBeInTheDocument()
    rerender(<FotoEspecie foto={null} {...NOMBRES} />)
    expect(screen.queryByText('Foto: Equipo del censo')).toBeNull()
  })

  it('si falla la foto grande queda la miniatura, con el texto alternativo', () => {
    const { container } = render(<FotoEspecie foto={FOTO} {...NOMBRES} />)
    fireEvent.error(imagen(container, COMPLETA))
    expect(container.querySelectorAll('img')).toHaveLength(1)
    expect(screen.getByRole('img', { name: /Molle/ })).toHaveAttribute('src', MINIATURA)
  })

  it('si fallan las dos vuelve «Foto pendiente», sin crédito', () => {
    const { container } = render(<FotoEspecie foto={FOTO} {...NOMBRES} />)
    fireEvent.error(imagen(container, COMPLETA))
    fireEvent.error(imagen(container, MINIATURA))
    expect(screen.getByText(TEXTOS_CARTILLA.fotoPendiente)).toBeInTheDocument()
    expect(container.querySelector('img')).toBeNull()
    expect(screen.queryByText(TEXTOS_CARTILLA.creditoFoto)).toBeNull()
  })

  it('al cambiar de foto no arrastra los fallos de la anterior', () => {
    const { container, rerender } = render(
      <FotoEspecie foto={{ url: COMPLETA, miniaturaUrl: null }} {...NOMBRES} />,
    )
    fireEvent.error(imagen(container, COMPLETA))
    rerender(
      <FotoEspecie
        foto={{ url: 'https://f.invalid/otra.webp', miniaturaUrl: null }}
        {...NOMBRES}
      />,
    )
    expect(screen.getByRole('img')).toHaveAttribute('src', 'https://f.invalid/otra.webp')
  })

  it('una foto apaisada se ve entera; una vertical llena el marco', () => {
    const { container } = render(
      <FotoEspecie foto={{ url: COMPLETA, miniaturaUrl: null }} {...NOMBRES} />,
    )
    const nodo = imagen(container, COMPLETA)
    medidas(nodo, 640, 288)
    fireEvent.load(nodo)
    expect(nodo).toHaveClass('foto-arbol__imagen--apaisada')

    const otra = render(<FotoEspecie foto={{ url: MINIATURA, miniaturaUrl: null }} {...NOMBRES} />)
    const vertical = imagen(otra.container, MINIATURA)
    medidas(vertical, 900, 1200)
    fireEvent.load(vertical)
    expect(vertical).not.toHaveClass('foto-arbol__imagen--apaisada')
  })
})
