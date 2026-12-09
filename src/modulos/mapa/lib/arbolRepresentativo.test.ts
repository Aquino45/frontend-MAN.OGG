import { describe, expect, it } from 'vitest'
import type { ArbolFeature } from '@/api/cliente'
import { arbolDePrueba } from './arbolesDePrueba'
import { codigoRepresentativo } from './arbolRepresentativo'

const conFoto = (arbol: ArbolFeature, foto: string | null): ArbolFeature => ({
  ...arbol,
  properties: { ...arbol.properties, foto_miniatura_url: foto },
})

const propiedades = (arboles: ArbolFeature[]) => arboles.map((arbol) => arbol.properties)

describe('codigoRepresentativo', () => {
  it('es el primer árbol con foto, aunque haya otros antes', () => {
    const arboles = [
      arbolDePrueba('B-2', 'Molle', 'Schinus molle'),
      conFoto(arbolDePrueba('B-3', 'Molle', 'Schinus molle'), 'https://f.invalid/3.jpg'),
      conFoto(arbolDePrueba('B-1', 'Molle', 'Schinus molle'), 'https://f.invalid/1.jpg'),
    ]
    // «El primero con foto» sigue el orden por código, no el de llegada
    expect(codigoRepresentativo(propiedades(arboles))).toBe('B-1')
  })

  it('sin ninguna foto es el primero por código', () => {
    const arboles = [
      arbolDePrueba('S01-A012', 'Molle', 'Schinus molle'),
      arbolDePrueba('S01-A002', 'Molle', 'Schinus molle'),
      arbolDePrueba('S01-A100', 'Molle', 'Schinus molle'),
    ]
    expect(codigoRepresentativo(propiedades(arboles))).toBe('S01-A002')
  })

  it('una foto vacía o en blanco no cuenta', () => {
    const arboles = [
      conFoto(arbolDePrueba('A-1', 'Molle', null), '  '),
      conFoto(arbolDePrueba('A-2', 'Molle', null), 'https://f.invalid/2.jpg'),
    ]
    expect(codigoRepresentativo(propiedades(arboles))).toBe('A-2')
  })

  it('sin árboles no hay representante', () => {
    expect(codigoRepresentativo([])).toBeNull()
  })
})
