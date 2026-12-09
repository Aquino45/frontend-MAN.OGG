import { describe, expect, it } from 'vitest'
import { SPRITES_POR_ESPECIE } from '@/config/constantes'
import { arbolDePrueba } from './arbolesDePrueba'
import { especiesDelSector } from './especiesDeSector'
import { especiesSinSprite } from './especiesSinSprite'

describe('especiesSinSprite', () => {
  it('devuelve las especies que caen en el sprite genérico', () => {
    const especies = especiesDelSector([
      arbolDePrueba('A', 'Molle', 'Schinus molle'),
      arbolDePrueba('B', 'Eucalipto', 'Eucalyptus globulus'),
      arbolDePrueba('C', 'Palma real', 'Roystonea regia'),
      arbolDePrueba('D', null, 'Cedrela odorata'),
    ])
    expect(especiesSinSprite(especies).map((especie) => especie.clave)).toEqual([
      'eucalyptus globulus',
      'cedrela odorata',
    ])
  })

  it('las especies con sprite propio no salen', () => {
    const generos = Object.values(SPRITES_POR_ESPECIE).map(({ generos: [genero] }) => genero)
    const especies = especiesDelSector(
      generos.map((genero, indice) => arbolDePrueba(`A${indice}`, null, `${genero} sp`)),
    )
    expect(especiesSinSprite(especies)).toEqual([])
  })
})
