import { describe, expect, it } from 'vitest'
import type { SectorFeature } from '@/api/cliente'
import { filaDeConteo } from '@/compartido/conteosDePrueba'
import { FILTROS_VACIOS, type FiltrosExplorar } from './filtros'
import { especiesDeSector, filtrarEspecies } from './especiesDeSector'

const sector = (id: number) =>
  ({
    type: 'Feature',
    id,
    geometry: { type: 'Polygon', coordinates: [] },
    properties: { id, nombre: `Sector ${id}`, color: null, provisional: false, total_arboles: 0 },
  }) as unknown as SectorFeature

const SECTORES = [sector(1), sector(2)]
// Sector 1: Molle 1 vivo y 4 muertos; Palma real 3 vivos (2 sin ubicar). Sector 2: Huarango 3; Álamo 1
const FILAS = [
  filaDeConteo(1, 'Molle', 'Schinus molle', { vivosPublicados: 1, muertos: 4 }),
  filaDeConteo(1, 'Palma real', 'Roystonea regia', { vivosPublicados: 1, sinUbicar: 2 }),
  filaDeConteo(2, 'Huarango', 'Prosopis pallida', { vivosPublicados: 3 }),
  filaDeConteo(2, 'Álamo', null, { vivosPublicados: 1 }),
]

const con = (cambios: Partial<FiltrosExplorar>): FiltrosExplorar => ({
  ...FILTROS_VACIOS,
  ...cambios,
})
const nombres = (lista: ReturnType<typeof especiesDeSector>) =>
  lista.map((e) => `${e.sectorId}:${e.nombreComun}`)

describe('especiesDeSector', () => {
  it('una tarjeta por especie y sector, con sus datos y sin ningún código de árbol', () => {
    const lista = especiesDeSector(SECTORES, FILAS)
    expect(lista).toHaveLength(4)
    expect(lista[0]).toMatchObject({
      sectorId: 1,
      nombreSector: 'Sector 1',
      nombreComun: 'Palma real',
      nombreCientifico: 'Roystonea regia',
      cantidad: 3,
      muertos: 0,
    })
    expect(new Set(lista.map((e) => e.id)).size).toBe(lista.length)
    expect(JSON.stringify(lista)).not.toMatch(/uid|codigo|S0\d-A/i)
  })

  it('ordena por sector, luego por ejemplares de más a menos, luego por nombre', () => {
    expect(nombres(especiesDeSector(SECTORES, FILAS))).toEqual([
      '1:Palma real',
      '1:Molle',
      '2:Huarango',
      '2:Álamo',
    ])
  })

  it('sin filas, o sin sectores, no hay tarjetas', () => {
    expect(especiesDeSector(SECTORES, [])).toEqual([])
    expect(especiesDeSector([], FILAS)).toEqual([])
  })

  it('«ejemplares» son los vivos (publicados más sin ubicar) y los muertos van aparte', () => {
    const molle = especiesDeSector(SECTORES, FILAS).find((e) => e.nombreComun === 'Molle')
    expect(molle?.cantidad).toBe(1)
    expect(molle?.muertos).toBe(4)
  })

  it('«No identificado» va al final de su sector aunque tenga más vivos y más muertos', () => {
    const filas = [
      ...FILAS,
      filaDeConteo(1, 'No identificado', 'Por verificar', { vivosPublicados: 20, muertos: 50 }),
    ]
    expect(nombres(especiesDeSector(SECTORES, filas))).toEqual([
      '1:Palma real',
      '1:Molle',
      '1:No identificado',
      '2:Huarango',
      '2:Álamo',
    ])
  })

  it('una especie con solo muertos sale; una sin vivos ni muertos (solo en revisión) no', () => {
    const filas = [
      filaDeConteo(1, 'No identificado', 'Por verificar', { muertos: 134 }),
      filaDeConteo(1, 'Molle', 'Schinus molle', { enRevision: 2 }),
    ]
    const lista = especiesDeSector(SECTORES, filas)
    expect(nombres(lista)).toEqual(['1:No identificado'])
    expect(lista[0].cantidad).toBe(0)
  })

  it('una fila de un sector que no existe no sale', () => {
    expect(especiesDeSector([sector(1)], FILAS).map((e) => e.sectorId)).toEqual([1, 1])
  })
})

describe('filtrarEspecies', () => {
  const lista = especiesDeSector(SECTORES, FILAS)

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
