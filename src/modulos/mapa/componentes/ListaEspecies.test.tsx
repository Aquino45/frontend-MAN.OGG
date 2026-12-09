import { fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { TEXTOS_ESPECIE } from '@/config/constantes'
import { arbolesDeVariasEspecies, ESPECIE_HUARANGO, ESPECIE_MOLLE } from '../lib/arbolesDePrueba'
import { especiesDelSector, type EspecieDelSector } from '../lib/especiesDeSector'
import { ListaEspecies } from './ListaEspecies'

const ESPECIES = especiesDelSector(arbolesDeVariasEspecies())

function Conectada({ inicial = null }: { inicial?: string | null }) {
  const [clave, setClave] = useState<string | null>(inicial)
  const elegir = (especie: EspecieDelSector) =>
    setClave(especie.clave === clave ? null : especie.clave)
  return <ListaEspecies especies={ESPECIES} claveSeleccionada={clave} onElegir={elegir} />
}

const tarjeta = (nombre: string) => screen.getByRole('button', { name: new RegExp(`^${nombre}`) })

describe('ListaEspecies', () => {
  it('es una lista con nombre y una tarjeta por especie, de más a menos ejemplares', () => {
    render(<Conectada />)
    const lista = screen.getByRole('list', { name: TEXTOS_ESPECIE.grupo })
    const tarjetas = within(lista).getAllByRole('button')
    expect(tarjetas).toHaveLength(ESPECIES.length)
    expect(tarjetas[0]).toHaveTextContent('Molle')
    expect(tarjetas[0]).toHaveTextContent('3 ejemplares')
    expect(tarjetas[1]).toHaveTextContent('Huarango')
    expect(tarjetas[1]).toHaveTextContent('2 ejemplares')
  })

  it('no hay botones de filtro con conteo entre paréntesis', () => {
    render(<Conectada />)
    expect(screen.queryByRole('group', { name: TEXTOS_ESPECIE.grupo })).toBeNull()
    expect(screen.queryByRole('button', { name: /\(\d+\)/ })).toBeNull()
  })

  it('sin especies no dibuja nada', () => {
    const { container } = render(
      <ListaEspecies especies={[]} claveSeleccionada={null} onElegir={() => {}} />,
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('al empezar ninguna está elegida', () => {
    render(<Conectada />)
    for (const boton of screen.getAllByRole('button')) {
      expect(boton).toHaveAttribute('aria-pressed', 'false')
    }
  })

  it('solo la especie de la clave está elegida; elegir otra mueve la marca y repetir la quita', () => {
    render(<Conectada inicial={ESPECIE_MOLLE.clave} />)
    expect(tarjeta('Molle')).toHaveAttribute('aria-pressed', 'true')
    expect(tarjeta('Huarango')).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(tarjeta('Huarango'))
    expect(tarjeta('Huarango')).toHaveAttribute('aria-pressed', 'true')
    expect(tarjeta('Molle')).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(tarjeta('Huarango'))
    expect(tarjeta('Huarango')).toHaveAttribute('aria-pressed', 'false')
  })

  it('la elegida es la única que lleva la marca de texto', () => {
    const { container } = render(<Conectada inicial={ESPECIE_HUARANGO.clave} />)
    expect(container.querySelectorAll('.tarjeta-especie--elegida')).toHaveLength(1)
  })

  it('anuncia en una región de estado lo que se hace, y solo cuando la persona lo hace', () => {
    render(<Conectada />)
    expect(screen.getByRole('status')).toHaveTextContent('')
    fireEvent.click(tarjeta('Molle'))
    expect(screen.getByRole('status')).toHaveTextContent(
      'Resaltando 3 árboles de Molle en el mapa',
    )
    fireEvent.click(tarjeta('Molle'))
    expect(screen.getByRole('status')).toHaveTextContent('Sin especie resaltada')
  })

  it('se puede recorrer con el teclado: cada tarjeta es un botón enfocable', () => {
    render(<Conectada />)
    for (const boton of screen.getAllByRole('button')) {
      expect(boton).not.toHaveAttribute('tabindex', '-1')
    }
  })
})
