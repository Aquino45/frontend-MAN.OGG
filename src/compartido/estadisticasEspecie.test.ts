import { describe, expect, it } from 'vitest'
import { arbolDeEspecie, arbolesDeVariasEspecies } from './arbolesDePrueba'
import { estadisticasDeEspecie } from './estadisticasEspecie'

const propiedades = (arboles: ReturnType<typeof arbolesDeVariasEspecies>) =>
  arboles.map((arbol) => arbol.properties)

describe('estadisticasDeEspecie', () => {
  const molles = propiedades(
    arbolesDeVariasEspecies().filter((a) => a.properties.nombre_comun === 'Molle'),
  )

  it('cuenta los ejemplares', () => {
    expect(estadisticasDeEspecie(molles).ejemplares).toBe(3)
  })

  it('calcula la altura promedio, mínima y máxima solo de los árboles medidos', () => {
    expect(estadisticasDeEspecie(molles).altura).toEqual({
      promedio: 11,
      minimo: 10,
      maximo: 12,
      medidos: 2,
    })
  })

  it('suma el CO₂ de los árboles con dato y cuenta aparte los que no lo tienen', () => {
    expect(estadisticasDeEspecie(molles).co2).toEqual({
      totalKg: 150,
      conDato: 2,
      sinDato: 1,
    })
  })

  it('suma igual el CO₂ de los árboles que la API marca como simulados: la marca se ignora', () => {
    const arboles = propiedades([
      arbolDeEspecie('A', 'Molle', 'Schinus molle', { co2: 100, simulado: true }),
      arbolDeEspecie('B', 'Molle', 'Schinus molle', { co2: 50, simulado: false }),
    ])
    const co2 = estadisticasDeEspecie(arboles).co2
    expect(co2).toEqual({ totalKg: 150, conDato: 2, sinDato: 0 })
    expect(co2).not.toHaveProperty('simulados')
  })

  it('un árbol sin CO₂ cuenta como sin dato aunque venga marcado como simulado', () => {
    const sinCo2 = arbolDeEspecie('S', 'Molle', 'Schinus molle', { co2: null, simulado: true })
    expect(estadisticasDeEspecie([sinCo2.properties]).co2).toEqual({
      totalKg: null,
      conDato: 0,
      sinDato: 1,
    })
  })

  it('sin ninguna medida el promedio y el rango son null, no cero', () => {
    const huarango = propiedades(
      arbolesDeVariasEspecies().filter((a) => a.properties.nombre_comun === 'Huarango'),
    )
    const estadisticas = estadisticasDeEspecie(huarango)
    expect(estadisticas.altura).toEqual({ promedio: null, minimo: null, maximo: null, medidos: 0 })
    expect(estadisticas.co2.totalKg).toBeNull()
  })

  it('un árbol medido en cero metros cuenta como medida (no es «sin dato»)', () => {
    const [uno] = [arbolDeEspecie('Z', 'Molle', 'Schinus molle', { altura: 0, co2: 0 })]
    const estadisticas = estadisticasDeEspecie([uno.properties])
    expect(estadisticas.altura.medidos).toBe(1)
    expect(estadisticas.altura.promedio).toBe(0)
    expect(estadisticas.co2.totalKg).toBe(0)
  })

  it('ignora valores que no son números finitos', () => {
    const roto = arbolDeEspecie('R', 'Molle', 'Schinus molle', {
      altura: Number.NaN,
      co2: Number.POSITIVE_INFINITY,
    })
    const estadisticas = estadisticasDeEspecie([roto.properties])
    expect(estadisticas.altura.medidos).toBe(0)
    expect(estadisticas.co2.conDato).toBe(0)
  })

  it('sin árboles todo queda vacío', () => {
    expect(estadisticasDeEspecie([])).toEqual({
      ejemplares: 0,
      altura: { promedio: null, minimo: null, maximo: null, medidos: 0 },
      co2: { totalKg: null, conDato: 0, sinDato: 0 },
    })
  })
})
