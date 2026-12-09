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
