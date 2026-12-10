import { afterEach, describe, expect, it, vi } from 'vitest'
import { arbolesSector1Mock, conteosMock, sectoresMock } from '@/mocks'
import { ErrorApi, obtenerArbolesDeSector, obtenerConteos, obtenerSectores } from './cliente'

const SIN_MOCKS = { urlApi: 'http://api.prueba.invalid/v1', usarMocks: false }

const responder = (cuerpo: unknown) =>
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(cuerpo))))

const FILA = conteosMock.filas[0]
const SECTOR = sectoresMock.features[0]
const ARBOL = arbolesSector1Mock.features[0]

describe('el cliente rechaza un 200 que no cumple el contrato', () => {
  afterEach(() => vi.unstubAllGlobals())

  it.each([
    ['null', null],
    ['un objeto vacío', {}],
    ['filas en null', { filas: null }],
    ['una fila nula', { filas: [null] }],
    ['una fila sin campos', { filas: [{}] }],
    ['una fila sin «muertos»', { filas: [{ ...FILA, muertos: undefined }] }],
    ['una cifra en null', { filas: [{ ...FILA, vivos: null }] }],
  ])('/conteos: %s', async (_nombre, cuerpo) => {
    responder(cuerpo)
    await expect(obtenerConteos({ entorno: SIN_MOCKS })).rejects.toBeInstanceOf(ErrorApi)
  })

  it.each([
    ['null', null],
    ['un objeto vacío', {}],
    ['un feature sin campos', { features: [{}] }],
    ['un feature sin geometría', { features: [{ ...SECTOR, geometry: undefined }] }],
    ['un sector sin id', { features: [{ ...SECTOR, properties: { nombre: 'Sector 1' } }] }],
  ])('/sectores: %s', async (_nombre, cuerpo) => {
    responder(cuerpo)
    await expect(obtenerSectores({ entorno: SIN_MOCKS })).rejects.toBeInstanceOf(ErrorApi)
  })

  it.each([
    ['un objeto vacío', {}],
    ['un feature sin propiedades', { features: [{ geometry: null }] }],
    ['un árbol sin código', { features: [{ ...ARBOL, properties: { sector: 1 } }] }],
  ])('/sectores/1/arboles: %s', async (_nombre, cuerpo) => {
    responder(cuerpo)
    await expect(obtenerArbolesDeSector(1, { entorno: SIN_MOCKS })).rejects.toBeInstanceOf(ErrorApi)
  })

  it('las listas vacías son válidas', async () => {
    responder({ filas: [] })
    await expect(obtenerConteos({ entorno: SIN_MOCKS })).resolves.toEqual({ filas: [] })
    responder({ type: 'FeatureCollection', features: [] })
    await expect(obtenerSectores({ entorno: SIN_MOCKS })).resolves.toMatchObject({ features: [] })
  })

  it('los datos del contrato (con nombres y geometría en null) pasan', async () => {
    const sinNombre = { filas: [{ ...FILA, nombre_cientifico: null, nombre_comun: null }] }
    responder(sinNombre)
    await expect(obtenerConteos({ entorno: SIN_MOCKS })).resolves.toEqual(sinNombre)
    responder(conteosMock)
    await expect(obtenerConteos({ entorno: SIN_MOCKS })).resolves.toEqual(conteosMock)
    responder(sectoresMock)
    await expect(obtenerSectores({ entorno: SIN_MOCKS })).resolves.toEqual(sectoresMock)
    const sinUbicar = { features: [{ ...ARBOL, geometry: null }] }
    responder(sinUbicar)
    await expect(obtenerArbolesDeSector(1, { entorno: SIN_MOCKS })).resolves.toEqual(sinUbicar)
  })
})
