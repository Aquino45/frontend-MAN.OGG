import { describe, expect, it } from 'vitest'
import { sectoresMock } from '@/mocks'
import { sectoresParaLeyenda } from './leyendaSectores'

describe('sectoresParaLeyenda', () => {
  it('toma id, nombre y si es provisional de cada sector, en su orden', () => {
    const lista = sectoresParaLeyenda(sectoresMock.features)
    expect(lista).toHaveLength(sectoresMock.features.length)
    expect(lista[0]).toEqual({
      id: sectoresMock.features[0].properties.id,
      nombre: sectoresMock.features[0].properties.nombre,
      provisional: sectoresMock.features[0].properties.provisional,
    })
  })
})
