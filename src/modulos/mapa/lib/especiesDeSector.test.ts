import { describe, expect, it } from 'vitest'
import {
  arbolDePrueba,
  arbolesDeVariasEspecies,
  ESPECIE_HUARANGO,
  ESPECIE_MOLLE,
} from './arbolesDePrueba'
import { especiesDelSector, esSinIdentificar, nombreDeEspecie } from './especiesDeSector'

describe('especiesDelSector', () => {
  it('agrupa por especie con su conteo y deja fuera los árboles sin nombre', () => {
    const especies = especiesDelSector(arbolesDeVariasEspecies())
    expect(especies.map((especie) => [especie.clave, especie.cantidad])).toEqual([
      [ESPECIE_MOLLE.clave, 3],
      [ESPECIE_HUARANGO.clave, 2],
    ])
  })

  it('cuenta también los árboles sin ubicación (la lista los muestra)', () => {
    const molle = especiesDelSector(arbolesDeVariasEspecies()).find(
      (especie) => especie.clave === ESPECIE_MOLLE.clave,
    )
    expect(molle?.cantidad).toBe(3)
  })

  it('ordena por cantidad y, si empatan, por nombre', () => {
    const arboles = [
      arbolDePrueba('A', 'Zeta', 'Zeta zeta'),
      arbolDePrueba('B', 'Alfa', 'Alfa alfa'),
      arbolDePrueba('C', 'Mayor', 'Mayor mayor'),
      arbolDePrueba('D', 'Mayor', 'Mayor mayor'),
    ]
    expect(especiesDelSector(arboles).map((especie) => especie.nombreComun)).toEqual([
      'Mayor',
      'Alfa',
      'Zeta',
    ])
  })

  it('no distingue mayúsculas ni espacios de más: es la misma especie', () => {
    const arboles = [
      arbolDePrueba('A', 'Molle', 'Schinus molle'),
      arbolDePrueba('B', 'Molle', '  schinus MOLLE '),
    ]
    expect(especiesDelSector(arboles)).toHaveLength(1)
  })

  it('sin nombre científico agrupa por el común', () => {
    const arboles = [arbolDePrueba('A', 'Molle', null), arbolDePrueba('B', 'molle', null)]
    const [especie] = especiesDelSector(arboles)
    expect(especie.cantidad).toBe(2)
    expect(especie.nombreCientifico).toBeNull()
  })

  it('sin árboles no hay especies', () => {
    expect(especiesDelSector([])).toEqual([])
  })
})

describe('especiesDelSector: árbol representativo', () => {
  it('cada especie trae el código del árbol que abre su cartilla', () => {
    const arboles = [
      arbolDePrueba('Z-9', 'Molle', 'Schinus molle'),
      arbolDePrueba('Z-1', 'Molle', 'Schinus molle'),
      arbolDePrueba('Y-1', 'Huarango', 'Prosopis pallida'),
    ]
    const porClave = Object.fromEntries(
      especiesDelSector(arboles).map((especie) => [especie.clave, especie.codigoRepresentativo]),
    )
    expect(porClave).toEqual({ 'schinus molle': 'Z-1', 'prosopis pallida': 'Y-1' })
  })
})

describe('nombreDeEspecie', () => {
  it('prefiere el nombre común y, sin él, el científico', () => {
    expect(nombreDeEspecie({ nombreComun: 'Molle', nombreCientifico: 'Schinus molle' })).toBe(
      'Molle',
    )
    expect(nombreDeEspecie({ nombreComun: null, nombreCientifico: 'Schinus molle' })).toBe(
      'Schinus molle',
    )
  })
})

describe('especie sin identificar al final', () => {
  const sinIdentificar = (inicio: number, cuantos: number) =>
    Array.from({ length: cuantos }, (_, i) =>
      arbolDePrueba(`N-${inicio + i}`, 'No identificado', 'Por verificar'),
    )
  const muchos = (nombre: string, cientifico: string, cuantos: number) =>
    Array.from({ length: cuantos }, (_, i) => arbolDePrueba(`${nombre}-${i}`, nombre, cientifico))

  it('va al final aunque tenga más ejemplares que todas las demás', () => {
    const arboles = [
      ...sinIdentificar(1, 10),
      ...muchos('Molle', 'Schinus molle', 3),
      ...muchos('Huarango', 'Prosopis pallida', 5),
    ]
    const especies = especiesDelSector(arboles)
    expect(especies.map((especie) => especie.nombreComun)).toEqual([
      'Huarango',
      'Molle',
      'No identificado',
    ])
    expect(especies[2].cantidad).toBe(10)
  })

  it('el resto sigue de más a menos y, si empatan, por nombre', () => {
    const arboles = [
      ...sinIdentificar(1, 4),
      ...muchos('Zeta', 'Zeta zeta', 2),
      ...muchos('Alfa', 'Alfa alfa', 2),
      ...muchos('Mayor', 'Mayor mayor', 3),
    ]
    expect(especiesDelSector(arboles).map((especie) => especie.nombreComun)).toEqual([
      'Mayor',
      'Alfa',
      'Zeta',
      'No identificado',
    ])
  })

  it('sola, es la única tarjeta; y si no hay, nada cambia', () => {
    expect(especiesDelSector(sinIdentificar(1, 2))).toHaveLength(1)
    expect(
      especiesDelSector(muchos('Molle', 'Schinus molle', 2)).map((especie) => especie.nombreComun),
    ).toEqual(['Molle'])
  })

  it('se reconoce por el nombre común o por el científico, sin importar mayúsculas ni tildes', () => {
    const base = { clave: 'x', cantidad: 1, codigoRepresentativo: 'A' }
    expect(
      esSinIdentificar({ ...base, nombreComun: 'No identificado', nombreCientifico: null }),
    ).toBe(true)
    expect(
      esSinIdentificar({ ...base, nombreComun: '  NO   Identificádo ', nombreCientifico: null }),
    ).toBe(true)
    expect(
      esSinIdentificar({ ...base, nombreComun: null, nombreCientifico: 'por verificar' }),
    ).toBe(true)
    expect(
      esSinIdentificar({ ...base, nombreComun: 'Molle', nombreCientifico: 'Schinus molle' }),
    ).toBe(false)
    expect(esSinIdentificar({ ...base, nombreComun: 'Identificado', nombreCientifico: null })).toBe(
      false,
    )
  })

  it('un nombre que solo contiene «verificar» no cuenta', () => {
    const base = { clave: 'x', cantidad: 1, codigoRepresentativo: 'A' }
    expect(
      esSinIdentificar({
        ...base,
        nombreComun: 'Verificar',
        nombreCientifico: 'Especie por verificar luego',
      }),
    ).toBe(false)
  })
})
