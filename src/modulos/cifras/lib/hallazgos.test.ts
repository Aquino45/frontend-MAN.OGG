import { describe, expect, it } from 'vitest'
import { METRICAS_MAPA_CALOR } from '@/config/tablero'
import { arbolDePrueba } from './fabricasDePrueba'
import {
  dapMedioCm,
  hallazgoDispersion,
  hallazgoEspecies,
  hallazgoEstado,
  hallazgoMapa,
  hallazgoNativas,
  hallazgoTamano,
  rangoMasComun,
} from './hallazgos'
import type { FilaEspecie } from './tablero'

const especie = (clave: string | null, comun: string | null, cantidad: number): FilaEspecie => ({
  clave,
  etiqueta: clave ?? 'Otras',
  comun,
  cantidad,
  campo: cantidad,
  ejemplo: 0,
  serie: 0,
})

describe('hallazgoEspecies', () => {
  it('nombra la especie más común con su parte del total', () => {
    const filas = [
      especie('Roystonea regia', 'Palma real', 58),
      especie('Schinus molle', 'Molle', 9),
    ]
    expect(hallazgoEspecies(filas)).toBe('Palma real es la especie más común: 58 de 67 árboles')
  })

  it('sin nombre común usa el científico', () => {
    expect(hallazgoEspecies([especie('Ficus benjamina', null, 3)])).toBe(
      'Ficus benjamina es la especie más común: 3 de 3 árboles',
    )
  })

  it('con un empate arriba, o si lo más grande es «Otras», no afirma nada', () => {
    expect(hallazgoEspecies([especie('A', 'a', 2), especie('B', 'b', 2)])).toBeNull()
    expect(hallazgoEspecies([especie(null, null, 9), especie('A', 'a', 2)])).toBeNull()
    expect(hallazgoEspecies([])).toBeNull()
  })
})

describe('hallazgoNativas', () => {
  const proporcion = (nativas: number, total: number) => ({
    nativas,
    exoticas: total - nativas,
    sinDato: 0,
    total,
  })

  it('habla de los árboles de campo cuando los hay', () => {
    expect(hallazgoNativas({ campo: proporcion(21, 34), ejemplo: proporcion(24, 73) })).toBe(
      '21 de cada 34 árboles de campo son nativos (62 %)',
    )
  })

  it('si solo hay de ejemplo, lo dice', () => {
    expect(hallazgoNativas({ campo: null, ejemplo: proporcion(1, 2) })).toBe(
      '1 de cada 2 árboles de ejemplo son nativos (50 %)',
    )
  })

  it('sin árboles no afirma nada', () => {
    expect(hallazgoNativas({ campo: null, ejemplo: null })).toBeNull()
  })
})

describe('rangoMasComun y hallazgoTamano', () => {
  const rangos = [
    { desdeCm: 0, hastaCm: 50, campo: 2, ejemplo: 3 },
    { desdeCm: 50, hastaCm: 100, campo: 10, ejemplo: 55 },
    { desdeCm: 100, hastaCm: 150, campo: 4, ejemplo: 1 },
  ]

  it('el rango más común es el que junta más árboles, de campo y de ejemplo', () => {
    expect(rangoMasComun(rangos)).toBe(rangos[1])
    expect(hallazgoTamano({ rangos, sinDap: 0 })).toBe(
      'Lo más común es medir entre 50 y 100 cm de DAP: 65 de 75 árboles',
    )
  })

  it('con un empate, o sin árboles, no hay rango más común', () => {
    const empate = [rangos[0], { ...rangos[2], campo: 5, ejemplo: 0 }]
    expect(rangoMasComun(empate)).toBeNull()
    expect(hallazgoTamano({ rangos: empate, sinDap: 0 })).toBeNull()
    expect(rangoMasComun([{ desdeCm: 0, hastaCm: 50, campo: 0, ejemplo: 0 }])).toBeNull()
  })
})

describe('hallazgoDispersion', () => {
  const punto = (dapCm: number, alturaM: number, visible = true) => ({
    codigo: `P-${dapCm}`,
    especie: null,
    dapCm,
    alturaM,
    co2Kg: null,
    ejemplo: false,
    enlace: '/',
    serie: 0,
    visible,
  })

  it('dice el mayor DAP y la mayor altura de los árboles a la vista', () => {
    expect(hallazgoDispersion([punto(392, 12), punto(75, 5.5), punto(900, 40, false)])).toBe(
      'El más grueso mide 392 cm de DAP y el más alto, 12.0 m',
    )
  })

  it('sin puntos a la vista no afirma nada', () => {
    expect(hallazgoDispersion([punto(1, 1, false)])).toBeNull()
  })
})

describe('hallazgoEstado', () => {
  const fila = (segmentos: [string, number][]) => ({
    clave: '1',
    etiqueta: 'Sector 1',
    total: segmentos.reduce((suma, [, cantidad]) => suma + cantidad, 0),
    segmentos: segmentos.map(([estado, cantidad]) => ({
      estado,
      estilo: 'otro',
      ejemplo: false,
      cantidad,
    })),
  })

  it('suma cada estado en todos los sectores y nombra el más común', () => {
    const filas = [
      fila([
        ['Bueno', 20],
        ['Regular', 12],
      ]),
      fila([
        ['Bueno', 13],
        ['Malo', 5],
      ]),
    ]
    expect(hallazgoEstado(filas)).toBe('«Bueno» es el estado más común: 33 de 50 árboles')
  })

  it('con un empate o sin árboles no afirma nada', () => {
    expect(
      hallazgoEstado([
        fila([
          ['Bueno', 2],
          ['Malo', 2],
        ]),
      ]),
    ).toBeNull()
    expect(hallazgoEstado([])).toBeNull()
  })
})

describe('hallazgoMapa', () => {
  const sector = (id: number, valor: number | null) => ({
    id,
    nombre: `Sector ${id}`,
    valor,
    arbolesCampo: 0,
    arbolesEjemplo: 0,
  })

  it('nombra el sector con más de lo que mide el mapa', () => {
    const datos = [sector(1, 34), sector(2, 19), sector(3, null)]
    expect(hallazgoMapa(datos, METRICAS_MAPA_CALOR.arboles)).toBe('Sector 1 tiene más árboles: 34')
    expect(hallazgoMapa(datos, METRICAS_MAPA_CALOR.dap)).toBe(
      'Sector 1 tiene el mayor DAP medio: 34 cm',
    )
  })

  it('en CO₂ escribe el valor con su unidad', () => {
    expect(hallazgoMapa([sector(1, 402_400), sector(2, 100)], METRICAS_MAPA_CALOR.co2)).toMatch(
      /^Sector 1 guarda más CO₂: 402\.4 t/,
    )
  })

  it('con un empate o sin datos no afirma nada', () => {
    expect(hallazgoMapa([sector(1, 5), sector(2, 5)], METRICAS_MAPA_CALOR.arboles)).toBeNull()
    expect(hallazgoMapa([sector(1, null)], METRICAS_MAPA_CALOR.arboles)).toBeNull()
    expect(hallazgoMapa([sector(1, 0)], METRICAS_MAPA_CALOR.arboles)).toBeNull()
  })
})

describe('dapMedioCm', () => {
  it('promedia solo los árboles con DAP', () => {
    const arboles = [
      arbolDePrueba('A', { dap_cm: 100 }),
      arbolDePrueba('B', { dap_cm: 50 }),
      arbolDePrueba('C', { dap_cm: null }),
    ]
    expect(dapMedioCm(arboles)).toBe(75)
  })

  it('sin ningún DAP no hay promedio', () => {
    expect(dapMedioCm([arbolDePrueba('A', { dap_cm: null })])).toBeNull()
  })
})
