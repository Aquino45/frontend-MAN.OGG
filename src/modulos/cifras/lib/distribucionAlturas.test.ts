import { describe, expect, it } from 'vitest'
import { distribucionDeAlturas } from './distribucionAlturas'
import { arbolDePrueba } from './fabricasDePrueba'

const conAlturas = (...alturas: (number | null)[]) =>
  alturas.map(
    (altura_total_m, indice) => arbolDePrueba(`S01-A00${indice}`, { altura_total_m }).properties,
  )

describe('distribucionDeAlturas', () => {
  it('cuenta cada árbol en un solo tramo; el límite cae en el tramo que empieza en él', () => {
    const { tramos, medidos } = distribucionDeAlturas(conAlturas(1, 3, 5.9, 6, 30), [3, 6])
    expect(tramos.map(({ desde, hasta, cantidad }) => [desde, hasta, cantidad])).toEqual([
      [null, 3, 1],
      [3, 6, 2],
      [6, null, 2],
    ])
    expect(medidos).toBe(5)
  })

  it('los árboles sin altura no entran a ningún tramo y se cuentan aparte', () => {
    const { tramos, medidos, sinMedida } = distribucionDeAlturas(conAlturas(null, 4, null), [3])
    expect(tramos.map(({ cantidad }) => cantidad)).toEqual([0, 1])
    expect(medidos).toBe(1)
    expect(sinMedida).toBe(2)
  })
})
