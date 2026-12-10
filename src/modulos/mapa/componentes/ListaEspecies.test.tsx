import { fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { TEXTOS_ESPECIE } from '@/config/constantes'
import { filaDeConteo } from '@/compartido/conteosDePrueba'
import { arbolesDeVariasEspecies, ESPECIE_HUARANGO, ESPECIE_MOLLE } from '../lib/arbolesDePrueba'
import { especiesDelSector, type EspecieDelSector } from '../lib/especiesDeSector'
import { ListaEspecies } from './ListaEspecies'

// Molle 3 y Huarango 2 con árboles publicados; Álamo (4 vivos sin ubicar) y «No identificado» no tienen ninguno
const FILAS = [
  filaDeConteo(1, 'Molle', 'Schinus molle', { vivosPublicados: 3, muertos: 2 }),
  filaDeConteo(1, 'Huarango', 'Prosopis pallida', { vivosPublicados: 2 }),
  filaDeConteo(1, 'Álamo', 'Populus alba', { sinUbicar: 4 }),
  filaDeConteo(1, 'No identificado', 'Por verificar', { muertos: 7 }),
]
const ESPECIES = especiesDelSector(arbolesDeVariasEspecies(), FILAS)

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
    const tarjetas = within(lista).getAllByRole('listitem')
    expect(tarjetas).toHaveLength(ESPECIES.length)
    expect(tarjetas.map((tarjeta) => tarjeta.textContent)).toEqual([
      expect.stringContaining('Álamo'),
      expect.stringContaining('Molle'),
      expect.stringContaining('Huarango'),
      expect.stringContaining('No identificado'),
    ])
    expect(tarjetas[1]).toHaveTextContent('3 ejemplares')
    expect(tarjetas[1]).toHaveTextContent('2 muertos')
    expect(tarjetas[3]).toHaveTextContent('0 ejemplares')
    expect(tarjetas[3]).toHaveTextContent('7 muertos')
  })

  it('solo las especies con árbol publicado son botones; las demás son tarjetas sin botón', () => {
    render(<Conectada />)
    const lista = screen.getByRole('list', { name: TEXTOS_ESPECIE.grupo })
    expect(within(lista).getAllByRole('button')).toHaveLength(2)
    const alamo = within(lista).getAllByRole('listitem')[0]
    expect(within(alamo).queryByRole('button')).toBeNull()
    expect(alamo).toHaveTextContent('4 ejemplares')
    expect(alamo).toHaveTextContent(TEXTOS_ESPECIE.sinArbolesEnElMapa)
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
    expect(screen.getByRole('status')).toHaveTextContent('Resaltando 3 árboles de Molle en el mapa')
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
