import { describe, expect, it } from 'vitest'
import { arbolesSector1Mock } from '@/mocks'
import { codigosDelRango, sectoresDeCodigos, separarPorExistencia } from './rango'

const arboles = arbolesSector1Mock.features

describe('codigosDelRango', () => {
  it('da todos los códigos entre los dos extremos, con tres dígitos', () => {
    expect(codigosDelRango('S01', 'a9', 'S01-A011')).toEqual({
      codigos: ['S01-A009', 'S01-A010', 'S01-A011'],
    })
    expect(codigosDelRango('S01', 'A034', 'A234')).toHaveProperty('codigos.length', 201)
  })

  it('admite el código por ubicación sin letra', () => {
    expect(codigosDelRango('S03', '262', '263')).toEqual({ codigos: ['S03-262', 'S03-263'] })
  })

  it.each([
    ['', 'A002', 'incompleto'],
    ['A001', 'xyz', 'formato'],
    ['S02-A001', 'A002', 'formato'],
    ['A001', '002', 'letras'],
    ['A005', 'A001', 'invertido'],
  ])('rechaza «%s» a «%s» (%s)', (desde, hasta, error) => {
    expect(codigosDelRango('S01', desde, hasta)).toEqual({ error })
  })
})

describe('árboles del rango', () => {
  it('saca los sectores de los códigos cargados', () => {
    expect(sectoresDeCodigos(arboles)).toEqual(['S01'])
  })

  it('separa los que existen, con su nombre común, de los que faltan', () => {
    const { placas, faltantes } = separarPorExistencia(
      ['S01-A001', 'S01-A003', 'S01-A015'],
      arboles,
    )
    expect(placas).toEqual([
      { codigo: 'S01-A001', nombre: 'Molle' },
      { codigo: 'S01-A015', nombre: '' },
    ])
    expect(faltantes).toEqual(['S01-A003'])
  })
})
