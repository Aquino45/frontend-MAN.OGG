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
  serie: 0,
})

describe('hallazgoEspecies', () => {
  it('nombra la especie más común y su proporción del total', () => {
    const filas = [
      especie('Roystonea regia', 'Palma real', 20),
      especie('Prosopis pallida', 'Huarango', 9),
    ]
    expect(hallazgoEspecies(filas)).toBe('Palma real es la especie más común: 20 de 29')
  })

  it('usa el nombre científico cuando no hay nombre común', () => {
    expect(hallazgoEspecies([especie('Ficus benjamina', null, 3)])).toBe(
      'Ficus benjamina es la especie más común: 3 de 3',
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

  it('muestra la proporción de nativas', () => {
    expect(hallazgoNativas(proporcion(21, 34))).toBe('21 de 34 árboles son nativos (62 %)')
  })

  it('sin árboles no afirma nada', () => {
    expect(hallazgoNativas(null)).toBeNull()
  })
})

describe('rangoMasComun y hallazgoTamano', () => {
  const rangos = [
    { desdeCm: 0, hastaCm: 50, cantidad: 2 },
    { desdeCm: 50, hastaCm: 100, cantidad: 10 },
    { desdeCm: 100, hastaCm: 150, cantidad: 4 },
  ]

  it('devuelve el rango de DAP con más árboles', () => {
    expect(rangoMasComun(rangos)).toBe(rangos[1])
    expect(hallazgoTamano({ rangos, sinDap: 0 })).toBe(
      'Lo más común es medir entre 50 y 100 cm de DAP: 10 de 16',
    )
  })

  it('con un empate, o sin árboles, no hay rango más común', () => {
    const empate = [rangos[0], { ...rangos[2], cantidad: 2 }]
    expect(rangoMasComun(empate)).toBeNull()
    expect(hallazgoTamano({ rangos: empate, sinDap: 0 })).toBeNull()
    expect(rangoMasComun([{ desdeCm: 0, hastaCm: 50, cantidad: 0 }])).toBeNull()
  })
})

describe('hallazgoDispersion', () => {
  const punto = (dapCm: number, alturaM: number, visible = true) => ({
    codigo: `P-${dapCm}`,
    especie: null,
    dapCm,
    alturaM,
    co2Kg: null,
    enlace: '/',
    serie: 0,
    visible,
  })

  it('dice el mayor DAP y la mayor altura de los árboles visibles', () => {
    const puntos = [punto(392, 12), punto(75, 5.5), punto(900, 40, false)]
    expect(hallazgoDispersion(puntos)).toBe(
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
        ['Bueno', 1],
        ['Sin dato', 1],
      ]),
    ]
    expect(hallazgoEstado(filas)).toBe('«Bueno» es el estado más común: 21 de 34')
  })

  it('«Sin dato» no es un estado: de él no se afirma nada', () => {
    expect(
      hallazgoEstado([
        fila([
          ['Sin dato', 9],
          ['Bueno', 2],
        ]),
      ]),
    ).toBe('«Bueno» es el estado más común: 2 de 11')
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
  const sector = (id: number, valor: number | null, arboles = 0) => ({
    id,
    nombre: `Sector ${id}`,
    valor,
    arboles,
  })

  it('en árboles, nombra el sector con más árboles', () => {
    const datos = [sector(1, 34, 34), sector(2, 12, 12)]
    expect(hallazgoMapa(datos, METRICAS_MAPA_CALOR.arboles)).toBe('Sector 1 tiene más árboles: 34')
  })

  it('en CO₂ y en DAP dice el valor con su unidad', () => {
    const conCo2 = [sector(1, 402_400, 34), sector(2, 100, 3)]
    expect(hallazgoMapa(conCo2, METRICAS_MAPA_CALOR.co2)).toMatch(
      /^Sector 1 guarda más CO₂: 402\.4 t/,
    )
    const conDap = [sector(1, 80, 5), sector(2, 120, 7)]
    expect(hallazgoMapa(conDap, METRICAS_MAPA_CALOR.dap)).toBe(
      'Sector 2 tiene el mayor DAP medio: 120 cm',
    )
  })

  it('con un empate o sin datos no afirma nada', () => {
    const empate = [sector(1, 5, 5), sector(2, 5, 5)]
    expect(hallazgoMapa(empate, METRICAS_MAPA_CALOR.arboles)).toBeNull()
    expect(hallazgoMapa([sector(1, null)], METRICAS_MAPA_CALOR.arboles)).toBeNull()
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
