import { describe, expect, it } from 'vitest'
import { arbolCompletoMock } from '@/mocks'
import { arbolDeEspecie, arbolesDeVariasEspecies } from '@/compartido/arbolesDePrueba'
import { datosDeEspecie } from './datosDeEspecie'

const TODOS = arbolesDeVariasEspecies()

describe('datosDeEspecie', () => {
  it('toma la especie del árbol pedido y reúne todos sus ejemplares del campus', () => {
    const datos = datosDeEspecie(TODOS, 'T-M2', null)
    expect(datos?.clave).toBe('schinus molle')
    expect(datos?.nombreComun).toBe('Molle')
    expect(datos?.nombreCientifico).toBe('Schinus molle')
    expect(datos?.arboles.map((arbol) => arbol.codigo).sort()).toEqual(['T-M1', 'T-M2', 'T-M3'])
  })

  it('trae las estadísticas calculadas de esos árboles', () => {
    const datos = datosDeEspecie(TODOS, 'T-M1', null)
    expect(datos?.estadisticas.ejemplares).toBe(3)
    expect(datos?.estadisticas.altura.promedio).toBe(11)
    expect(datos?.estadisticas.co2.totalKg).toBe(150)
  })

  it('un código que no está entre los árboles no tiene especie', () => {
    expect(datosDeEspecie(TODOS, 'T-NO', null)).toBeNull()
  })

  it('un árbol sin ningún nombre es su propia «especie sin identificar»', () => {
    const sinNombre = arbolDeEspecie('T-SN', null, null, { altura: 7 })
    const datos = datosDeEspecie([...TODOS, sinNombre], 'T-SN', null)
    expect(datos?.clave).toBeNull()
    expect(datos?.nombreComun).toBeNull()
    expect(datos?.arboles).toHaveLength(1)
  })

  it('la ficha y la foto salen del detalle del árbol pedido', () => {
    const detalle = {
      ...arbolCompletoMock,
      foto_url: 'https://f.invalid/grande.jpg',
      foto_miniatura_url: 'https://f.invalid/chica.jpg',
    }
    const datos = datosDeEspecie(TODOS, 'T-M1', detalle)
    expect(datos?.ficha).toEqual(arbolCompletoMock.ficha_especie)
    expect(datos?.foto).toEqual({
      url: 'https://f.invalid/grande.jpg',
      miniaturaUrl: 'https://f.invalid/chica.jpg',
    })
  })

  it('sin detalle, la foto es la miniatura de cualquier ejemplar y la ficha es null', () => {
    const datos = datosDeEspecie(TODOS, 'T-M1', null)
    expect(datos?.ficha).toBeNull()
    expect(datos?.foto).toEqual({
      url: null,
      miniaturaUrl: 'https://fotos.prueba.invalid/molle.jpg',
    })
  })

  it('sin ninguna foto, no hay foto (la vista pone el sprite)', () => {
    expect(datosDeEspecie(TODOS, 'T-H1', null)?.foto).toBeNull()
  })

  it('el nombre común y el científico se toman limpios, sin espacios de más', () => {
    const sucio = arbolDeEspecie('T-S', '  Molle ', ' Schinus molle  ')
    const datos = datosDeEspecie([sucio], 'T-S', null)
    expect(datos?.nombreComun).toBe('Molle')
    expect(datos?.nombreCientifico).toBe('Schinus molle')
  })

  it('una especie con nombre no es «sin identificar», tenga o no ficha', () => {
    expect(datosDeEspecie(TODOS, 'T-M1', null)?.sinIdentificar).toBe(false)
    expect(datosDeEspecie(TODOS, 'T-M1', arbolCompletoMock)?.sinIdentificar).toBe(false)
  })

  it('un árbol sin ningún nombre es «sin identificar»', () => {
    const sinNombre = arbolDeEspecie('T-SN', null, null)
    expect(datosDeEspecie([...TODOS, sinNombre], 'T-SN', null)?.sinIdentificar).toBe(true)
  })

  it('«No identificado» y «Por verificar» son «sin identificar»', () => {
    const porNombre = arbolDeEspecie('T-NI', 'No identificado', null)
    const porCientifico = arbolDeEspecie('T-PV', null, 'Por verificar')
    const todos = [...TODOS, porNombre, porCientifico]
    expect(datosDeEspecie(todos, 'T-NI', null)?.sinIdentificar).toBe(true)
    expect(datosDeEspecie(todos, 'T-PV', null)?.sinIdentificar).toBe(true)
  })
})

describe('datosDeEspecie: de qué árbol sale la foto grande', () => {
  const conFoto = (codigo: string, miniatura: string | null) => ({
    ...TODOS[0],
    id: codigo,
    properties: { ...TODOS[0].properties, codigo, foto_miniatura_url: miniatura },
  })
  const arboles = [
    conFoto('S01-A001', null),
    conFoto('S01-A010', 'https://f.invalid/10-mini.webp'),
    conFoto('S01-A002', 'https://f.invalid/2-mini.webp'),
  ]

  it('si el árbol abierto no tiene, es el primero de la especie por código que la tenga', () => {
    const datos = datosDeEspecie(arboles, 'S01-A001', null)
    expect(datos?.codigoDeFoto).toBe('S01-A002')
    expect(datos?.foto).toEqual({ url: null, miniaturaUrl: 'https://f.invalid/2-mini.webp' })
  })

  it('si el árbol abierto tiene foto, no hace falta otro', () => {
    const detalle = {
      ...arbolCompletoMock,
      foto_url: 'https://f.invalid/10.webp',
      foto_miniatura_url: 'https://f.invalid/10-mini.webp',
    }
    expect(datosDeEspecie(arboles, 'S01-A010', detalle)?.codigoDeFoto).toBeNull()
  })

  it('si nadie tiene foto, no se pide ninguna', () => {
    expect(datosDeEspecie([conFoto('S01-A001', null)], 'S01-A001', null)?.codigoDeFoto).toBeNull()
  })
})
