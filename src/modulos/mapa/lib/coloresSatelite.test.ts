import { describe, expect, it } from 'vitest'
import { SECTOR_COLORES_CANTIDAD } from '@/config/constantes'
import { leerColoresSatelite } from './coloresSatelite'

describe('leerColoresSatelite', () => {
  it('lee el contorno y la paleta de los sectores de sus tokens y les quita los espacios', () => {
    const valores: Record<string, string> = { '--punto-borde': ' negro ' }
    for (let i = 0; i < SECTOR_COLORES_CANTIDAD; i++) valores[`--sector-color-${i}`] = ` color${i} `
    const colores = leerColoresSatelite((nombre) => valores[nombre])
    expect(colores.contorno).toBe('negro')
    expect(colores.sectores).toEqual(
      Array.from({ length: SECTOR_COLORES_CANTIDAD }, (_, i) => `color${i}`),
    )
  })
})
