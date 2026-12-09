import { describe, expect, it } from 'vitest'
import type { SectorFeature } from '@/api/cliente'
import { indiceColorDeSector } from './colorSector'
import {
  coleccionSectores,
  limitesDeSector,
  limitesDeSectores,
  posicionEtiqueta,
  urlTeselasConClave,
} from './geojsonSatelite'

function sector(id: number, anillo: [number, number][]): SectorFeature {
  return {
    type: 'Feature',
    id,
    geometry: { type: 'Polygon', coordinates: [anillo] },
    properties: {
      id,
      nombre: `Sector ${id}`,
      color: null,
      provisional: id === 2,
      total_arboles: 3,
    },
  }
}

const SECTOR_UNO = sector(1, [
  [-76.9, -11.9],
  [-76.8, -11.9],
  [-76.8, -11.8],
  [-76.9, -11.8],
  [-76.9, -11.9],
])
const SECTOR_DOS = sector(2, [
  [-76.8, -11.95],
  [-76.7, -11.95],
  [-76.7, -11.85],
  [-76.8, -11.85],
  [-76.8, -11.95],
])

describe('limitesDeSectores', () => {
  it('abarca los polígonos de todos los sectores', () => {
    expect(limitesDeSectores([SECTOR_UNO, SECTOR_DOS])).toEqual([
      [-76.9, -11.95],
      [-76.7, -11.8],
    ])
  })

  it('devuelve null si no hay sectores', () => {
    expect(limitesDeSectores([])).toBeNull()
  })
})

describe('limitesDeSector', () => {
  it('abarca solo el sector pedido', () => {
    expect(limitesDeSector([SECTOR_UNO, SECTOR_DOS], 2)).toEqual([
      [-76.8, -11.95],
      [-76.7, -11.85],
    ])
  })

  it('devuelve null si el sector no existe', () => {
    expect(limitesDeSector([SECTOR_UNO], 9)).toBeNull()
  })
})

describe('posicionEtiqueta', () => {
  it('cae dentro del sector, como la etiqueta del mapa ilustrado', () => {
    const [longitud, latitud] = posicionEtiqueta(SECTOR_UNO)
    expect(longitud).toBeCloseTo(-76.85, 5)
    expect(latitud).toBeCloseTo(-11.85, 5)
  })

  it('en un sector cóncavo sigue cayendo dentro del polígono', () => {
    const sectorEnL = sector(3, [
      [0, 0],
      [10, 0],
      [10, 2],
      [2, 2],
      [2, 10],
      [0, 10],
      [0, 0],
    ])
    const [longitud, latitud] = posicionEtiqueta(sectorEnL)
    const dentroDelBrazoHorizontal = longitud >= 0 && longitud <= 10 && latitud >= 0 && latitud <= 2
    const dentroDelBrazoVertical = longitud >= 0 && longitud <= 2 && latitud >= 0 && latitud <= 10
    expect(dentroDelBrazoHorizontal || dentroDelBrazoVertical).toBe(true)
  })
})

describe('coleccionSectores: color', () => {
  it('cada sector lleva el índice de su color, que sale de su id y no de su posición', () => {
    const enOrden = coleccionSectores([SECTOR_UNO, SECTOR_DOS], null)
    const alReves = coleccionSectores([SECTOR_DOS, SECTOR_UNO], null)
    expect(enOrden.features.map((f) => f.properties.indiceColor)).toEqual([
      indiceColorDeSector(1),
      indiceColorDeSector(2),
    ])
    expect(alReves.features.map((f) => f.properties.indiceColor)).toEqual([
      indiceColorDeSector(2),
      indiceColorDeSector(1),
    ])
  })
})

describe('coleccionSectores', () => {
  it('marca el sector activo y conserva la geometría del contrato', () => {
    const coleccion = coleccionSectores([SECTOR_UNO, SECTOR_DOS], 2)
    expect(coleccion.features).toHaveLength(2)
    expect(coleccion.features[0].geometry).toEqual(SECTOR_UNO.geometry)
    expect(coleccion.features.map((f) => f.properties?.activo)).toEqual([false, true])
    expect(coleccion.features[1].properties?.provisional).toBe(true)
  })

  it('no marca ninguno sin sector activo', () => {
    const coleccion = coleccionSectores([SECTOR_UNO], null)
    expect(coleccion.features[0].properties?.activo).toBe(false)
  })
})

describe('urlTeselasConClave', () => {
  it('agrega la clave como parámetro', () => {
    expect(urlTeselasConClave('https://teselas.test/{z}/{y}/{x}', 'abc')).toBe(
      'https://teselas.test/{z}/{y}/{x}?token=abc',
    )
  })

  it('respeta los parámetros que ya trae y escapa la clave', () => {
    expect(urlTeselasConClave('https://teselas.test/{z}/{y}/{x}?f=png', 'a b&c')).toBe(
      'https://teselas.test/{z}/{y}/{x}?f=png&token=a%20b%26c',
    )
  })
})
