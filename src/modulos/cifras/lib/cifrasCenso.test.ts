import { describe, expect, it } from 'vitest'
import { claveDeEspecie, contarEspecies } from '@/compartido/especiesPorZona'
import { arbolDePrueba, sectorDePrueba } from './fabricasDePrueba'
import { calcularCifrasCenso } from './cifrasCenso'

const SECTORES = [sectorDePrueba(1), sectorDePrueba(2), sectorDePrueba(3)]

const ARBOLES = [
  arbolDePrueba('S01-A001', {
    nombre_comun: 'Molle',
    nombre_cientifico: 'Schinus molle',
    altura_total_m: 12,
    co2_almacenado_kg: 800,
    co2_simulado: true,
  }),
  arbolDePrueba('S01-A002', {
    nombre_comun: 'Palma real',
    nombre_cientifico: 'Roystonea regia',
    altura_total_m: 5.5,
    co2_almacenado_kg: 200,
    co2_simulado: false,
  }),
  arbolDePrueba('S01-A003', { nombre_cientifico: 'Roystonea regia' }),
  arbolDePrueba('S02-A001', {
    nombre_comun: 'Molle',
    nombre_cientifico: 'Schinus molle',
    altura_total_m: 9,
    co2_almacenado_kg: 30_000,
    co2_simulado: true,
  }),
  arbolDePrueba('S02-A002', { nombre_comun: 'Huarango' }),
  arbolDePrueba('S02-A003'),
]

describe('calcularCifrasCenso', () => {
  const cifras = calcularCifrasCenso(SECTORES, ARBOLES)

  it('el resumen cuenta árboles, sectores y especies como Inicio', () => {
    expect(cifras.totalArboles).toBe(6)
    expect(cifras.sectores).toBe(3)
    expect(cifras.especies).toBe(contarEspecies(ARBOLES))
    expect(cifras.especies).toBe(3)
    expect(cifras.sinEspecie).toBe(1)
  })

  it('árboles y especies por sector, incluso los sectores sin árboles', () => {
    expect(
      cifras.porSector.map(({ clave, arboles, especies }) => [clave, arboles, especies]),
    ).toEqual([
      ['1', 3, 2],
      ['2', 3, 2],
      ['3', 0, 0],
    ])
    expect(cifras.porSector[0].etiqueta).toBe('Sector 1')
  })

  it('una fila por especie con sus ejemplares, la más numerosa primero', () => {
    expect(cifras.porEspecie.map((fila) => [fila.clave, fila.ejemplares])).toEqual([
      [claveDeEspecie({ nombre_cientifico: 'Roystonea regia', nombre_comun: null }), 2],
      [claveDeEspecie({ nombre_cientifico: 'Schinus molle', nombre_comun: null }), 2],
      [claveDeEspecie({ nombre_cientifico: null, nombre_comun: 'Huarango' }), 1],
    ])
  })

  it('la altura de cada especie es promedio, mínimo y máximo de los árboles medidos', () => {
    const molle = cifras.porEspecie.find((fila) => fila.nombreCientifico === 'Schinus molle')
    expect(molle?.altura).toEqual({ promedio: 10.5, minimo: 9, maximo: 12, medidos: 2 })
    const palma = cifras.porEspecie.find((fila) => fila.nombreCientifico === 'Roystonea regia')
    expect(palma?.altura).toEqual({ promedio: 5.5, minimo: 5.5, maximo: 5.5, medidos: 1 })
    const huarango = cifras.porEspecie.find((fila) => fila.nombreComun === 'Huarango')
    expect(huarango?.altura.promedio).toBeNull()
  })

  it('el CO₂ de cada especie es la suma de la API; los árboles sin dato van aparte', () => {
    const molle = cifras.porEspecie.find((fila) => fila.nombreCientifico === 'Schinus molle')
    expect(molle?.co2).toMatchObject({ totalKg: 30_800, conDato: 2, sinDato: 0 })
    const palma = cifras.porEspecie.find((fila) => fila.nombreCientifico === 'Roystonea regia')
    expect(palma?.co2).toMatchObject({ totalKg: 200, conDato: 1, sinDato: 1 })
    const huarango = cifras.porEspecie.find((fila) => fila.nombreComun === 'Huarango')
    expect(huarango?.co2.totalKg).toBeNull()
  })

  it('la marca de simulado de la API se ignora: no hay campos de simulado en las cifras', () => {
    expect(cifras).not.toHaveProperty('hayCo2Simulado')
    expect(cifras.porEspecie[0].co2).not.toHaveProperty('simulados')
  })

  it('suma los árboles sin dato de CO₂ de todas las especies', () => {
    expect(cifras.sinDatoCo2).toBe(2)
  })

  it('el nombre de la fila une el común y el científico si vienen los dos', () => {
    const molle = cifras.porEspecie.find((fila) => fila.nombreCientifico === 'Schinus molle')
    expect(molle?.etiqueta).toBe('Molle (Schinus molle)')
    const huarango = cifras.porEspecie.find((fila) => fila.nombreComun === 'Huarango')
    expect(huarango?.etiqueta).toBe('Huarango')
  })

  it('sin datos todo da cero y sin filas', () => {
    expect(calcularCifrasCenso([], [])).toMatchObject({
      totalArboles: 0,
      especies: 0,
      sectores: 0,
      sinEspecie: 0,
      porSector: [],
      porEspecie: [],
      sinDatoCo2: 0,
    })
  })
})
