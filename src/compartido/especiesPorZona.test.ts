import { describe, expect, it } from 'vitest'
import type { ArbolFeature, SectorFeature } from '@/api/cliente'
import { claveDeEspecie, contarEspecies, especiesPorZona } from './especiesPorZona'

function arbol(
  codigo: string,
  sectorId: number,
  nombreComun: string | null,
  nombreCientifico: string | null,
): ArbolFeature {
  return {
    type: 'Feature',
    id: codigo,
    geometry: null,
    properties: {
      codigo,
      uid: `uid-${codigo}`,
      sector: sectorId,
      nombre_comun: nombreComun,
      nombre_cientifico: nombreCientifico,
      estado_general: null,
      foto_miniatura_url: null,
      destacado: false,
      motivo_destacado: null,
    },
  } as unknown as ArbolFeature
}

function sector(id: number): SectorFeature {
  return {
    type: 'Feature',
    id,
    geometry: { type: 'Polygon', coordinates: [] },
    properties: { id, nombre: `Sector ${id}`, color: null, provisional: false, total_arboles: 0 },
  } as SectorFeature
}

describe('claveDeEspecie', () => {
  it('es el nombre científico sin espacios de más y en minúsculas', () => {
    expect(claveDeEspecie({ nombre_comun: 'Molle', nombre_cientifico: '  Schinus MOLLE ' })).toBe(
      'schinus molle',
    )
  })

  it('sin científico usa el nombre común', () => {
    expect(claveDeEspecie({ nombre_comun: ' Molle ', nombre_cientifico: null })).toBe('molle')
    expect(claveDeEspecie({ nombre_comun: 'Molle', nombre_cientifico: '   ' })).toBe('molle')
  })

  it('sin ningún nombre no hay especie', () => {
    expect(claveDeEspecie({ nombre_comun: null, nombre_cientifico: null })).toBeNull()
    expect(claveDeEspecie({ nombre_comun: ' ', nombre_cientifico: '' })).toBeNull()
  })
})

describe('especiesPorZona', () => {
  const sectores = [sector(1), sector(2)]

  it('agrupa por especie y cuenta ejemplares, de la más a la menos frecuente', () => {
    const [zona] = especiesPorZona(
      [
        arbol('A1', 1, 'Molle', 'Schinus molle'),
        arbol('A2', 1, 'Palma real', 'Roystonea regia'),
        arbol('A3', 1, 'Palma real', 'Roystonea regia'),
        arbol('A4', 1, 'Palma real', 'Roystonea regia'),
        arbol('A5', 1, 'Molle', 'Schinus molle'),
      ],
      sectores,
      3,
    )
    expect(zona.especies.map((especie) => [especie.nombreCientifico, especie.cantidad])).toEqual([
      ['Roystonea regia', 3],
      ['Schinus molle', 2],
    ])
    expect(zona.nombreSector).toBe('Sector 1')
  })

  it('respeta el tope por zona y desempata por nombre', () => {
    const [zona] = especiesPorZona(
      [
        arbol('A1', 1, 'Ficus', 'Ficus benjamina'),
        arbol('A2', 1, 'Molle', 'Schinus molle'),
        arbol('A3', 1, 'Huarango', 'Neltuma pallida'),
        arbol('A4', 1, 'Eucalipto', 'Eucalyptus globulus'),
      ],
      sectores,
      3,
    )
    expect(zona.especies).toHaveLength(3)
    expect(zona.especies.map((especie) => especie.nombreCientifico)).toEqual([
      'Eucalyptus globulus',
      'Ficus benjamina',
      'Neltuma pallida',
    ])
  })

  it('sin tope devuelve todas las especies de la zona', () => {
    const [zona] = especiesPorZona(
      [
        arbol('A1', 1, 'Ficus', 'Ficus benjamina'),
        arbol('A2', 1, 'Molle', 'Schinus molle'),
        arbol('A3', 1, 'Huarango', 'Neltuma pallida'),
        arbol('A4', 1, 'Eucalipto', 'Eucalyptus globulus'),
      ],
      sectores,
    )
    expect(zona.especies).toHaveLength(4)
  })

  it('une mayúsculas y espacios, y usa el nombre común si falta el científico', () => {
    const [zona] = especiesPorZona(
      [
        arbol('A1', 1, 'Molle', ' schinus molle '),
        arbol('A2', 1, 'Molle', 'Schinus molle'),
        arbol('A3', 1, 'Tara', null),
        arbol('A4', 1, ' tara', null),
      ],
      sectores,
      3,
    )
    expect(zona.especies.map((especie) => especie.cantidad)).toEqual([2, 2])
    expect(zona.especies.find((especie) => especie.nombreCientifico === null)?.nombreComun).toBe(
      'Tara',
    )
  })

  it('ignora los árboles sin ningún nombre y las zonas sin especies', () => {
    const zonas = especiesPorZona(
      [arbol('A1', 1, null, null), arbol('A2', 2, 'Molle', 'Schinus molle')],
      sectores,
      3,
    )
    expect(zonas.map((zona) => zona.sectorId)).toEqual([2])
  })

  it('sigue el orden de los sectores de la API y no expone códigos de árbol', () => {
    const zonas = especiesPorZona(
      [arbol('B1', 2, 'Molle', 'Schinus molle'), arbol('A1', 1, 'Ficus', 'Ficus benjamina')],
      sectores,
      3,
    )
    expect(zonas.map((zona) => zona.sectorId)).toEqual([1, 2])
    expect(JSON.stringify(zonas)).not.toMatch(/A1|B1|uid-/)
  })

  it('un árbol de un sector que la API no trajo se ignora', () => {
    expect(especiesPorZona([arbol('A1', 9, 'Molle', 'Schinus molle')], sectores, 3)).toEqual([])
  })
})

describe('contarEspecies', () => {
  it('cuenta cada especie una vez, por nombre científico o, si falta, el común', () => {
    const arboles = [
      arbol('A1', 1, 'Molle', 'Schinus molle'),
      arbol('A2', 1, 'Molle', ' schinus MOLLE '),
      arbol('A3', 2, 'Palma', null),
      arbol('A4', 2, 'palma ', null),
      arbol('A5', 2, null, 'Prosopis pallida'),
    ]
    expect(contarEspecies(arboles)).toBe(3)
  })

  it('un árbol sin ningún nombre no cuenta como especie', () => {
    expect(contarEspecies([arbol('A1', 1, null, null), arbol('A2', 1, '  ', '')])).toBe(0)
    expect(contarEspecies([])).toBe(0)
  })
})
