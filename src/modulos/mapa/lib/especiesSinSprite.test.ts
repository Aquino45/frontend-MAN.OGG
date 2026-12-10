import { describe, expect, it } from 'vitest'
import { SPRITES_POR_ESPECIE } from '@/config/constantes'
import { filaDeConteo } from '@/compartido/conteosDePrueba'
import { especiesDelSector } from './especiesDeSector'
import { especiesSinSprite } from './especiesSinSprite'

describe('especiesSinSprite', () => {
  it('devuelve las especies que caen en el sprite genérico', () => {
    const especies = especiesDelSector(
      [],
      [
        filaDeConteo(1, 'Molle', 'Schinus molle', { vivosPublicados: 1 }),
        filaDeConteo(1, 'Eucalipto', 'Eucalyptus globulus', { vivosPublicados: 1 }),
        filaDeConteo(1, 'Palma real', 'Roystonea regia', { vivosPublicados: 1 }),
        filaDeConteo(1, null, 'Cedrela odorata', { vivosPublicados: 1 }),
      ],
    )
    expect(especiesSinSprite(especies).map((especie) => especie.clave)).toEqual([
      'cedrela odorata',
      'eucalyptus globulus',
    ])
  })

  it('las especies con sprite propio no salen', () => {
    const generos = Object.values(SPRITES_POR_ESPECIE).map(({ generos: [genero] }) => genero)
    const especies = especiesDelSector(
      [],
      generos.map((genero) => filaDeConteo(1, null, `${genero} sp`, { vivosPublicados: 1 })),
    )
    expect(especiesSinSprite(especies)).toEqual([])
  })
})
