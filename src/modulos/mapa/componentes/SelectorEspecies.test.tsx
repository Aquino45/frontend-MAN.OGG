import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { TEXTOS_ESPECIE } from '@/config/constantes'
import { arbolesDeVariasEspecies, ESPECIE_HUARANGO, ESPECIE_MOLLE } from '../lib/arbolesDePrueba'
import { especiesDelSector } from '../lib/especiesDeSector'
import { SelectorEspecies } from './SelectorEspecies'

const ESPECIES = especiesDelSector(arbolesDeVariasEspecies())

function Conectado({ inicial = null }: { inicial?: string | null }) {
  const [clave, setClave] = useState<string | null>(inicial)
  return <SelectorEspecies especies={ESPECIES} claveSeleccionada={clave} onSeleccionar={setClave} />
}

const botonMolle = () => screen.getByRole('button', { name: /^Molle/ })
const botonHuarango = () => screen.getByRole('button', { name: /^Huarango/ })

describe('SelectorEspecies', () => {
  it('es un grupo con nombre y un botón por especie, con su conteo', () => {
    render(<Conectado />)
    const grupo = screen.getByRole('group', { name: TEXTOS_ESPECIE.grupo })
    expect(grupo).toContainElement(botonMolle())
    expect(botonMolle()).toHaveAccessibleName('Molle (3)')
    expect(botonHuarango()).toHaveAccessibleName('Huarango (2)')
    expect(screen.getAllByRole('button')).toHaveLength(ESPECIES.length)
  })

  it('sin especies no dibuja nada', () => {
    const { container } = render(
      <SelectorEspecies especies={[]} claveSeleccionada={null} onSeleccionar={() => {}} />,
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('ninguna está seleccionada al empezar', () => {
    render(<Conectado />)
    for (const boton of screen.getAllByRole('button')) {
      expect(boton).toHaveAttribute('aria-pressed', 'false')
    }
  })

  it('al elegir una queda marcada con aria-pressed y con una marca que no es solo color', () => {
    const { container } = render(<Conectado />)
    fireEvent.click(botonMolle())
    expect(botonMolle()).toHaveAttribute('aria-pressed', 'true')
    expect(botonHuarango()).toHaveAttribute('aria-pressed', 'false')
    expect(botonMolle()).toHaveClass('selector-especies__boton--elegida')
    expect(container.querySelectorAll('.selector-especies__marca')).toHaveLength(1)
    expect(botonMolle().querySelector('.selector-especies__marca')).not.toBeNull()
  })

  it('elegir otra mueve la selección y volver a pulsar la misma la quita', () => {
    render(<Conectado inicial={ESPECIE_MOLLE.clave} />)
    fireEvent.click(botonHuarango())
    expect(botonHuarango()).toHaveAttribute('aria-pressed', 'true')
    expect(botonMolle()).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(botonHuarango())
    expect(
      screen.getAllByRole('button').every((b) => b.getAttribute('aria-pressed') === 'false'),
    ).toBe(true)
  })

  it('avisa la clave al elegir y null al quitar', () => {
    const alSeleccionar = vi.fn()
    const { rerender } = render(
      <SelectorEspecies
        especies={ESPECIES}
        claveSeleccionada={null}
        onSeleccionar={alSeleccionar}
      />,
    )
    fireEvent.click(botonHuarango())
    expect(alSeleccionar).toHaveBeenLastCalledWith(ESPECIE_HUARANGO.clave)
    rerender(
      <SelectorEspecies
        especies={ESPECIES}
        claveSeleccionada={ESPECIE_HUARANGO.clave}
        onSeleccionar={alSeleccionar}
      />,
    )
    fireEvent.click(botonHuarango())
    expect(alSeleccionar).toHaveBeenLastCalledWith(null)
  })

  it('anuncia el cambio en una región de estado para lectores de pantalla', () => {
    render(<Conectado />)
    const estado = screen.getByRole('status')
    expect(estado).toHaveClass('solo-lectores')
    expect(estado).toBeEmptyDOMElement()
    fireEvent.click(botonMolle())
    expect(estado).toHaveTextContent('Resaltando 3 árboles de Molle en el mapa')
    fireEvent.click(botonHuarango())
    expect(estado).toHaveTextContent('Resaltando 2 árboles de Huarango en el mapa')
    fireEvent.click(botonHuarango())
    expect(estado).toHaveTextContent('Sin especie resaltada')
  })

  it('se maneja con el teclado: son botones nativos que se alcanzan con Tab', () => {
    render(<Conectado />)
    for (const boton of screen.getAllByRole('button')) {
      expect(boton.tagName).toBe('BUTTON')
      expect(boton).not.toHaveAttribute('tabindex', '-1')
    }
  })
})
