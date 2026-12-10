import { describe, expect, it } from 'vitest'
import type { ZonaConEspecies } from '@/compartido/especiesPorZona'
import { FILTROS_VACIOS, type FiltrosExplorar } from './filtros'
import { especiesDeSector, filtrarEspecies } from './especiesDeSector'

const especie = (
  nombreComun: string | null,
  nombreCientifico: string | null,
  cantidad: number,
) => ({
  clave: (nombreCientifico ?? nombreComun ?? '').toLowerCase(),
  nombreComun,
  nombreCientifico,
  cantidad,
})

const ZONAS: ZonaConEspecies[] = [
  {
    sectorId: 1,
    nombreSector: 'Sector 1',
    especies: [especie('Molle', 'Schinus molle', 1), especie('Palma real', 'Roystonea regia', 3)],
  },
  {
    sectorId: 2,
    nombreSector: 'Sector 2',
    especies: [especie('Huarango', 'Prosopis pallida', 3), especie('Álamo', null, 1)],
  },
]

const con = (cambios: Partial<FiltrosExplorar>): FiltrosExplorar => ({
  ...FILTROS_VACIOS,
  ...cambios,
})
const nombres = (lista: ReturnType<typeof especiesDeSector>) =>
  lista.map((e) => `${e.sectorId}:${e.nombreComun}`)

describe('especiesDeSector', () => {
  it('una tarjeta por especie y sector, con sus datos y sin ningún código de árbol', () => {
    const lista = especiesDeSector(ZONAS)
    expect(lista).toHaveLength(4)
    expect(lista[0]).toMatchObject({
      sectorId: 1,
      nombreSector: 'Sector 1',
      nombreComun: 'Palma real',
      nombreCientifico: 'Roystonea regia',
      cantidad: 3,
    })
    expect(new Set(lista.map((e) => e.id)).size).toBe(lista.length)
    expect(JSON.stringify(lista)).not.toMatch(/uid|codigo|S0\d-A/i)
  })

  it('ordena por sector, luego por ejemplares de más a menos, luego por nombre', () => {
    expect(nombres(especiesDeSector(ZONAS))).toEqual([
      '1:Palma real',
      '1:Molle',
      '2:Huarango',
      '2:Álamo',
    ])
  })

  it('sin zonas no hay tarjetas', () => {
    expect(especiesDeSector([])).toEqual([])
  })
})

describe('filtrarEspecies', () => {
  const lista = especiesDeSector(ZONAS)

  it('sin filtros devuelve todas', () => {
    expect(filtrarEspecies(lista, FILTROS_VACIOS)).toHaveLength(4)
  })

  it.each([
    ['nombre común', 'palma', 1],
    ['nombre científico', 'PROSOPIS', 1],
    ['sin tildes', 'alamo', 1],
    ['con tildes', 'ÁLAMO', 1],
  ])('busca por %s', (_nombre, texto, cuantas) => {
    expect(filtrarEspecies(lista, con({ busqueda: texto }))).toHaveLength(cuantas)
  })

  it('ya no busca por código de árbol ni por nombre de sector', () => {
    expect(filtrarEspecies(lista, con({ busqueda: 's01-a001' }))).toEqual([])
    expect(filtrarEspecies(lista, con({ busqueda: 'sector 2' }))).toEqual([])
  })

  it('filtra por sector', () => {
    expect(nombres(filtrarEspecies(lista, con({ sectorId: 1 })))).toEqual([
      '1:Palma real',
      '1:Molle',
    ])
  })

  it('combina los filtros con «y»', () => {
    const filtros = con({ busqueda: 'prosopis', sectorId: 2 })
    expect(filtrarEspecies(lista, filtros)).toHaveLength(1)
    expect(filtrarEspecies(lista, { ...filtros, sectorId: 1 })).toEqual([])
  })
})
