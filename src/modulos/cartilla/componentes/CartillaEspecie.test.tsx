import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { NOMBRE_CAMPUS, TEXTOS_CARTILLA } from '@/config/constantes'
import { arbolCompletoMock } from '@/mocks'
import { arbolesDeVariasEspecies } from '@/compartido/arbolesDePrueba'
import { datosDeEspecie, type DatosEspecie } from '../lib/datosDeEspecie'
import { CartillaEspecie } from './CartillaEspecie'

const TODOS = arbolesDeVariasEspecies()
const MOLLE = datosDeEspecie(TODOS, 'T-M1', null) as DatosEspecie
const HUARANGO = datosDeEspecie(TODOS, 'T-H1', null) as DatosEspecie

function conFicha(datos: DatosEspecie, dato_curioso: string | null): DatosEspecie {
  return {
    ...datos,
    ficha: {
      ...(arbolCompletoMock.ficha_especie as NonNullable<typeof arbolCompletoMock.ficha_especie>),
      dato_curioso,
    },
  }
}

describe('CartillaEspecie: encabezado', () => {
  it('es la ficha de la especie: nombre común, científico en cursiva y ejemplares', () => {
    const { container } = render(<CartillaEspecie especie={MOLLE} />)
    expect(screen.getByRole('article', { name: 'Molle' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Molle' })).toBeInTheDocument()
    expect(container.querySelector('em')).toHaveTextContent('Schinus molle')
    expect(screen.getByText(new RegExp(`3 ejemplares · ${NOMBRE_CAMPUS}`))).toBeInTheDocument()
  })

  it('el título recibe el foco por programa (refTitulo) sin ser interactivo', () => {
    render(<CartillaEspecie especie={MOLLE} />)
    expect(screen.getByRole('heading', { name: 'Molle' })).toHaveAttribute('tabindex', '-1')
  })

  it('una especie sin nombres dice «Sin dato»', () => {
    const sinNombre = { ...MOLLE, nombreComun: null, nombreCientifico: null }
    render(<CartillaEspecie especie={sinNombre} />)
    expect(screen.getAllByText(TEXTOS_CARTILLA.sinDato).length).toBeGreaterThanOrEqual(1)
  })
})

describe('CartillaEspecie: alturas', () => {
  it('muestra promedio, mínima y máxima calculadas, y cuántos árboles se midieron', () => {
    render(<CartillaEspecie especie={MOLLE} />)
    const bloque = screen.getByRole('region', { name: TEXTOS_CARTILLA.altura })
    expect(within(bloque).getByText('11.0 m')).toBeInTheDocument()
    expect(within(bloque).getByText('10.0 m')).toBeInTheDocument()
    expect(within(bloque).getByText('12.0 m')).toBeInTheDocument()
    expect(within(bloque).getByText('Medido en 2 árboles')).toBeInTheDocument()
    expect(within(bloque).getByText(TEXTOS_CARTILLA.alturaPromedio)).toBeInTheDocument()
    expect(within(bloque).getByText(TEXTOS_CARTILLA.alturaMinima)).toBeInTheDocument()
    expect(within(bloque).getByText(TEXTOS_CARTILLA.alturaMaxima)).toBeInTheDocument()
  })

  it('una especie sin medidas dice «Sin dato», no cero', () => {
    render(<CartillaEspecie especie={HUARANGO} />)
    const bloque = screen.getByRole('region', { name: TEXTOS_CARTILLA.altura })
    expect(within(bloque).getAllByText(TEXTOS_CARTILLA.sinDato).length).toBeGreaterThanOrEqual(1)
    expect(within(bloque).queryByText(/0\.0 m/)).toBeNull()
  })
})

describe('CartillaEspecie: CO₂', () => {
  it('muestra el total de la especie, la nota «Simulado» y los árboles sin dato', () => {
    render(<CartillaEspecie especie={MOLLE} />)
    const bloque = screen.getByRole('region', { name: TEXTOS_CARTILLA.co2Almacenado })
    expect(within(bloque).getByText('150')).toBeInTheDocument()
    expect(within(bloque).getByText(TEXTOS_CARTILLA.co2Simulado)).toBeInTheDocument()
    expect(within(bloque).getByText('Incluye 1 valor simulado')).toBeInTheDocument()
    expect(within(bloque).getByText('1 árbol sin dato de CO₂ no se suma')).toBeInTheDocument()
  })

  it('sin valores simulados no sale la nota', () => {
    const sinSimulados = {
      ...MOLLE,
      estadisticas: { ...MOLLE.estadisticas, co2: { ...MOLLE.estadisticas.co2, simulados: 0 } },
    }
    render(<CartillaEspecie especie={sinSimulados} />)
    expect(screen.queryByText(TEXTOS_CARTILLA.co2Simulado)).toBeNull()
  })

  it('sin CO₂ en ningún árbol dice «Sin dato»', () => {
    render(<CartillaEspecie especie={HUARANGO} />)
    const bloque = screen.getByRole('region', { name: TEXTOS_CARTILLA.co2Almacenado })
    expect(within(bloque).getByText(TEXTOS_CARTILLA.sinDato)).toBeInTheDocument()
  })
})

describe('CartillaEspecie: historia y datos curiosos', () => {
  it('sin contenido de la API, ambos dicen «Pendiente de redactar» con la marca de texto provisional', () => {
    const { container } = render(<CartillaEspecie especie={MOLLE} />)
    for (const titulo of [TEXTOS_CARTILLA.historia, TEXTOS_CARTILLA.datosCuriosos]) {
      const bloque = screen.getByRole('region', { name: titulo })
      expect(within(bloque).getByText(TEXTOS_CARTILLA.pendienteDeRedactar)).toBeInTheDocument()
      expect(within(bloque).getByText(TEXTOS_CARTILLA.provisional)).toBeInTheDocument()
    }
    expect(container.querySelectorAll('[data-provisional="true"]')).toHaveLength(2)
  })

  it('con dato curioso en la ficha lo muestra con su fuente, sin marca provisional', () => {
    render(<CartillaEspecie especie={conFicha(MOLLE, 'Sus raíces bajan muchos metros.')} />)
    const bloque = screen.getByRole('region', { name: TEXTOS_CARTILLA.datosCuriosos })
    expect(within(bloque).getByText('Sus raíces bajan muchos metros.')).toBeInTheDocument()
    expect(within(bloque).getByText(/^Fuente:/)).toBeInTheDocument()
    expect(within(bloque).queryByText(TEXTOS_CARTILLA.provisional)).toBeNull()
  })

  it('la historia sigue provisional mientras la API no la traiga', () => {
    render(<CartillaEspecie especie={conFicha(MOLLE, 'Un dato.')} />)
    const bloque = screen.getByRole('region', { name: TEXTOS_CARTILLA.historia })
    expect(within(bloque).getByText(TEXTOS_CARTILLA.provisional)).toBeInTheDocument()
  })

  it('con ficha sin dato curioso (null) los datos curiosos siguen provisionales', () => {
    render(<CartillaEspecie especie={conFicha(MOLLE, null)} />)
    const bloque = screen.getByRole('region', { name: TEXTOS_CARTILLA.datosCuriosos })
    expect(within(bloque).getByText(TEXTOS_CARTILLA.pendienteDeRedactar)).toBeInTheDocument()
  })
})

describe('CartillaEspecie: ya no hay nada por árbol', () => {
  it('no muestra código, estado, DAP, copa, ubicación, observaciones ni cápsulas', () => {
    const { container } = render(<CartillaEspecie especie={conFicha(MOLLE, 'Un dato.')} />)
    expect(container).not.toHaveTextContent(/T-M\d|S01-/)
    expect(container).not.toHaveTextContent(
      /\bDAP\b|\bCopa\b|Estado:|Estado de conservación|Observaciones|UTM/,
    )
    expect(screen.queryByText('Sobre este árbol')).toBeNull()
    expect(screen.queryByText('Destacado')).toBeNull()
    expect(screen.queryAllByRole('button')).toHaveLength(0)
    expect(container.querySelector('.chip-estado, .capsula, .indicadores-arbol')).toBeNull()
  })
})
