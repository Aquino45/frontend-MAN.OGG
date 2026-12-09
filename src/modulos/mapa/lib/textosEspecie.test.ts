import { describe, expect, it } from 'vitest'
import { REGION_INTERFAZ } from '@/config/constantes'
import { anuncioDeEspecie, textoEjemplares } from './textosEspecie'

describe('textoEjemplares', () => {
  it('dice «1 ejemplar» en singular y «N ejemplares» en plural', () => {
    expect(textoEjemplares(1)).toBe('1 ejemplar')
    expect(textoEjemplares(34)).toBe('34 ejemplares')
  })

  it('separa los miles con el formato del sitio', () => {
    const miles = new Intl.NumberFormat(REGION_INTERFAZ).format(1234)
    expect(textoEjemplares(1234)).toBe(`${miles} ejemplares`)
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
