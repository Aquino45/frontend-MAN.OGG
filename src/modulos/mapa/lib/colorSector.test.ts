import { describe, expect, it } from 'vitest'
import { SECTOR_COLORES_CANTIDAD } from '@/config/constantes'
import { indiceColorDeSector, variableColorDeSector, variableSolidaDeSector } from './colorSector'

describe('indiceColorDeSector', () => {
  it('es estable: el mismo id da siempre el mismo color', () => {
    expect(indiceColorDeSector(3)).toBe(indiceColorDeSector(3))
  })

  it('los 5 sectores actuales (ids 1 a 5) tienen colores distintos', () => {
    const indices = [1, 2, 3, 4, 5].map((id) => indiceColorDeSector(id))
    expect(new Set(indices).size).toBe(5)
  })

  it('depende del id y no del orden en que llegan los sectores', () => {
    const alReves = [5, 4, 3, 2, 1].map((id) => [id, indiceColorDeSector(id)] as const)
    const enOrden = [1, 2, 3, 4, 5].map((id) => [id, indiceColorDeSector(id)] as const)
    expect(new Map(alReves)).toEqual(new Map(enOrden))
  })

  it('un sector nuevo sigue cayendo dentro de la paleta, también más allá de su tamaño', () => {
    for (const id of [6, 7, 8, 9, 40, 1000]) {
      const indice = indiceColorDeSector(id)
      expect(indice).toBeGreaterThanOrEqual(0)
      expect(indice).toBeLessThan(SECTOR_COLORES_CANTIDAD)
    }
    expect(indiceColorDeSector(1 + SECTOR_COLORES_CANTIDAD)).toBe(indiceColorDeSector(1))
  })

  it('un id raro (cero, negativo o decimal) no rompe', () => {
    for (const id of [0, -3, 2.7, Number.NaN]) {
      const indice = indiceColorDeSector(id)
      expect(Number.isInteger(indice)).toBe(true)
      expect(indice).toBeGreaterThanOrEqual(0)
      expect(indice).toBeLessThan(SECTOR_COLORES_CANTIDAD)
    }
  })
})

describe('variableColorDeSector', () => {
  it('apunta al token de la paleta del sector', () => {
    expect(variableColorDeSector(1)).toBe(`var(--sector-color-${indiceColorDeSector(1)})`)
    expect(variableColorDeSector(2)).toBe(`var(--sector-color-${indiceColorDeSector(2)})`)
  })
})

describe('variableSolidaDeSector', () => {
  it('usa la misma posición de la paleta que el color de línea', () => {
    for (const id of [1, 2, 5, 9]) {
      expect(variableSolidaDeSector(id)).toBe(`var(--sector-solido-${indiceColorDeSector(id)})`)
    }
    expect(variableSolidaDeSector(1)).toBe('var(--sector-solido-0)')
  })
})
