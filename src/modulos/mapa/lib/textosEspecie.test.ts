import { describe, expect, it } from 'vitest'
import { anuncioDeEspecie, etiquetaDeEspecie } from './textosEspecie'

describe('etiquetaDeEspecie', () => {
  it('une el nombre y el conteo', () => {
    expect(etiquetaDeEspecie('Molle', 3)).toBe('Molle (3)')
  })
})

describe('anuncioDeEspecie', () => {
  it('dice cuántos árboles se resaltan, en plural y en singular', () => {
    expect(anuncioDeEspecie('Molle', 3)).toBe('Resaltando 3 árboles de Molle en el mapa')
    expect(anuncioDeEspecie('Molle', 1)).toBe('Resaltando 1 árbol de Molle en el mapa')
  })

  it('sin especie avisa que se quitó el resaltado', () => {
    expect(anuncioDeEspecie(null, 0)).toBe('Sin especie resaltada')
  })
})
