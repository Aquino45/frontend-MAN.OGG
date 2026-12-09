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
  origenDelHallazgo,
  rangoMasComun,
} from './hallazgos'
import type { FilaEspecie } from './tablero'

const especie = (
  clave: string | null,
  comun: string | null,
  campo: number,
  ejemplo = 0,
): FilaEspecie => ({
  clave,
  etiqueta: clave ?? 'Otras',
  comun,
  cantidad: campo + ejemplo,
  campo,
  ejemplo,
  serie: 0,
})

describe('origenDelHallazgo', () => {
  it('se habla de los árboles de campo si hay alguno; si no, de los de ejemplo', () => {
    expect(origenDelHallazgo(3, 70)).toBe('campo')
    expect(origenDelHallazgo(0, 70)).toBe('ejemplo')
    expect(origenDelHallazgo(0, 0)).toBeNull()
  })
})

describe('hallazgoEspecies', () => {
  it('nombra la especie más común de campo, sin sumarle los árboles de ejemplo', () => {
    const filas = [
      especie('Roystonea regia', 'Palma real', 20, 38),
      especie('Prosopis pallida', 'Huarango', 9, 60),
    ]
    expect(hallazgoEspecies(filas)).toBe(
      'Palma real es la especie más común entre los árboles de campo: 20 de 29',
    )
  })

  it('si solo hay árboles de ejemplo, lo dice', () => {
    expect(hallazgoEspecies([especie('Ficus benjamina', null, 0, 3)])).toBe(
      'Ficus benjamina es la especie más común entre los árboles de ejemplo: 3 de 3',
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
      '21 de 34 árboles de campo son nativos (62 %)',
    )
  })

  it('si solo hay de ejemplo, lo dice', () => {
    expect(hallazgoNativas({ campo: null, ejemplo: proporcion(1, 2) })).toBe(
      '1 de 2 árboles de ejemplo son nativos (50 %)',
    )
  })

  it('sin árboles no afirma nada', () => {
    expect(hallazgoNativas({ campo: null, ejemplo: null })).toBeNull()
  })
})

describe('rangoMasComun y hallazgoTamano', () => {
  const rangos = [
    { desdeCm: 0, hastaCm: 50, campo: 2, ejemplo: 90 },
    { desdeCm: 50, hastaCm: 100, campo: 10, ejemplo: 55 },
    { desdeCm: 100, hastaCm: 150, campo: 4, ejemplo: 1 },
  ]

  it('el rango más común es el de más árboles de campo, aunque otro tenga más de ejemplo', () => {
    expect(rangoMasComun(rangos)).toBe(rangos[1])
    expect(hallazgoTamano({ rangos, sinDap: 0 })).toBe(
      'Entre los árboles de campo, lo más común es medir entre 50 y 100 cm de DAP: 10 de 16',
    )
  })

  it('si solo hay árboles de ejemplo, lo dice', () => {
    const soloEjemplo = rangos.map((rango) => ({ ...rango, campo: 0 }))
    expect(hallazgoTamano({ rangos: soloEjemplo, sinDap: 0 })).toBe(
      'Entre los árboles de ejemplo, lo más común es medir entre 0 y 50 cm de DAP: 90 de 146',
    )
  })

  it('con un empate, o sin árboles, no hay rango más común', () => {
    const empate = [rangos[0], { ...rangos[2], campo: 2 }]
    expect(rangoMasComun(empate)).toBeNull()
    expect(hallazgoTamano({ rangos: empate, sinDap: 0 })).toBeNull()
    expect(rangoMasComun([{ desdeCm: 0, hastaCm: 50, campo: 0, ejemplo: 0 }])).toBeNull()
  })
})

describe('hallazgoDispersion', () => {
  const punto = (dapCm: number, alturaM: number, ejemplo = false, visible = true) => ({
    codigo: `P-${dapCm}`,
    especie: null,
    dapCm,
    alturaM,
    co2Kg: null,
    ejemplo,
    enlace: '/',
    serie: 0,
    visible,
  })

  it('dice el mayor DAP y la mayor altura de los árboles de campo a la vista', () => {
    const puntos = [
      punto(392, 12),
      punto(75, 5.5),
      punto(422, 13, true),
      punto(900, 40, false, false),
    ]
    expect(hallazgoDispersion(puntos)).toBe(
      'Entre los árboles de campo, el más grueso mide 392 cm de DAP y el más alto, 12.0 m',
    )
  })

  it('si solo hay puntos de ejemplo a la vista, lo dice', () => {
    expect(hallazgoDispersion([punto(422, 13, true)])).toBe(
      'Entre los árboles de ejemplo, el más grueso mide 422 cm de DAP y el más alto, 13.0 m',
    )
  })

  it('sin puntos a la vista no afirma nada', () => {
    expect(hallazgoDispersion([punto(1, 1, false, false)])).toBeNull()
  })
})

describe('hallazgoEstado', () => {
  const fila = (segmentos: [string, number, boolean?][]) => ({
    clave: '1',
    etiqueta: 'Sector 1',
    total: segmentos.reduce((suma, [, cantidad]) => suma + cantidad, 0),
    segmentos: segmentos.map(([estado, cantidad, ejemplo = false]) => ({
      estado,
      estilo: 'otro',
      ejemplo,
      cantidad,
    })),
  })

  it('suma cada estado de los árboles de campo en todos los sectores y nombra el más común', () => {
    const filas = [
      fila([
        ['Bueno', 20],
        ['Regular', 12],
        ['Malo', 60, true],
      ]),
      fila([
        ['Bueno', 1],
        ['Sin dato', 1],
      ]),
    ]
    expect(hallazgoEstado(filas)).toBe(
      '«Bueno» es el estado más común entre los árboles de campo: 21 de 34',
    )
  })

  it('«Sin dato» no es un estado: de él no se afirma nada', () => {
    expect(
      hallazgoEstado([
        fila([
          ['Sin dato', 9],
          ['Bueno', 2],
        ]),
      ]),
    ).toBe('«Bueno» es el estado más común entre los árboles de campo: 2 de 11')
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
  const sector = (id: number, valor: number | null, campo = 0, ejemplo = 0) => ({
    id,
    nombre: `Sector ${id}`,
    valor,
    arbolesCampo: campo,
    arbolesEjemplo: ejemplo,
  })

  it('en árboles, cuenta los de campo aunque otro sector tenga más de ejemplo', () => {
    const datos = [sector(1, 34, 34, 0), sector(2, 60, 0, 60)]
    expect(hallazgoMapa(datos, METRICAS_MAPA_CALOR.arboles)).toBe(
      'Sector 1 tiene más árboles de campo: 34',
    )
  })

  it('en CO₂ y en DAP no afirma nada si el mapa mezcla campo y ejemplo', () => {
    const mezclado = [sector(1, 402_400, 34, 0), sector(2, 100, 0, 19)]
    expect(hallazgoMapa(mezclado, METRICAS_MAPA_CALOR.co2)).toBeNull()
    expect(hallazgoMapa(mezclado, METRICAS_MAPA_CALOR.dap)).toBeNull()
  })

  it('con un solo origen, en CO₂ y en DAP dice el valor con su unidad y de qué datos es', () => {
    const deCampo = [sector(1, 402_400, 34), sector(2, 100, 3)]
    expect(hallazgoMapa(deCampo, METRICAS_MAPA_CALOR.co2)).toMatch(
      /^Sector 1 guarda más CO₂ \(datos de campo\): 402\.4 t/,
    )
    const deEjemplo = [sector(1, 80, 0, 5), sector(2, 120, 0, 7)]
    expect(hallazgoMapa(deEjemplo, METRICAS_MAPA_CALOR.dap)).toBe(
      'Sector 2 tiene el mayor DAP medio (datos de ejemplo): 120 cm',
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
