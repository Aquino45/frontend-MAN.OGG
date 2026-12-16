import { describe, expect, it } from 'vitest'
import { TEXTOS_BLOQUES_CIFRAS as T } from '@/config/tablero'
import { alternativaDe, porcentajeDe, porcentajesDeProporcion } from './graficos'

describe('porcentajeDe', () => {
  it('es la parte del máximo, y 0 si el máximo es 0', () => {
    expect(porcentajeDe(5, 20)).toBe('25%')
    expect(porcentajeDe(0, 0)).toBe('0%')
  })
})

describe('porcentajesDeProporcion', () => {
  it('redondea y las dos partes siempre suman 100', () => {
    expect(porcentajesDeProporcion(7, 10)).toEqual({ vivos: 41, muertos: 59, enRevision: 0 })
    expect(porcentajesDeProporcion(1, 1)).toEqual({ vivos: 50, muertos: 50, enRevision: 0 })
    expect(porcentajesDeProporcion(1, 2)).toEqual({ vivos: 33, muertos: 67, enRevision: 0 })
  })

  it('con los en revisión las tres partes también suman 100', () => {
    expect(porcentajesDeProporcion(7, 10, 1)).toEqual({ vivos: 39, muertos: 56, enRevision: 5 })
    expect(porcentajesDeProporcion(1, 1, 1)).toEqual({ vivos: 34, muertos: 33, enRevision: 33 })
  })

  it('sin árboles todas son 0', () => {
    expect(porcentajesDeProporcion(0, 0)).toEqual({ vivos: 0, muertos: 0, enRevision: 0 })
  })
})

describe('alternativaDe', () => {
  const filas = [
    { etiqueta: 'Palma', valor: 2, texto: '2 árboles' },
    { etiqueta: 'Molle', valor: 5, texto: '5 árboles' },
  ]

  it('dice el título, cuántas filas hay y cuál es la mayor', () => {
    const texto = alternativaDe('Árboles por especie', filas)
    expect(texto).toContain('Árboles por especie')
    expect(texto).toContain('2')
    expect(texto).toContain('Molle: 5 árboles')
  })

  it('sin ningún valor lo dice sin inventar un mayor', () => {
    expect(alternativaDe('CO₂', [{ etiqueta: 'Palma', valor: 0, texto: 'Sin dato' }])).toBe(
      T.alternativaSinDatos.replace('{titulo}', 'CO₂'),
    )
  })
})
