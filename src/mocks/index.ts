// Datos simulados con la forma exacta de los ejemplos del contrato 0.7.0 (VITE_USAR_MOCKS=true).
import type { ArbolColeccion } from '@/api/cliente'
import type { components } from '@/api/schema'
import arbolCompletoJson from './arbol-completo.json'
import arbolRealJson from './arbol-real.json'
import conteosJson from './conteos.json'
import placasAdminJson from './placas-admin.json'
import sector1ArbolesJson from './sector-1-arboles.json'
import sectoresJson from './sectores.json'

type Esquemas = components['schemas']

// Forma que TypeScript infiere al importar un JSON: los literales pasan a string y las tuplas
// a arreglos. Si el contrato agrega, quita o cambia de tipo un campo, `satisfies` falla.
type ComoJson<Tipo> = Tipo extends string
  ? string
  : Tipo extends readonly (infer Elemento)[]
    ? ComoJson<Elemento>[]
    : Tipo extends object
      ? { [Clave in keyof Tipo]: ComoJson<Tipo[Clave]> }
      : Tipo

export const sectoresMock = sectoresJson satisfies ComoJson<
  Esquemas['SectorColeccion']
> as Esquemas['SectorColeccion']

// La lista del sector 1 tiene la forma del contrato 0.7.0: el resumen trae DAP, altura y origen
export const arbolesSector1Mock =
  sector1ArbolesJson satisfies ComoJson<ArbolColeccion> as ArbolColeccion

// Los conteos de /conteos (contrato 0.10.0): con la forma del contrato y coherentes con los árboles del mock
export const conteosMock = conteosJson satisfies ComoJson<
  Esquemas['Conteos']
> as Esquemas['Conteos']

export const arbolRealMock = arbolRealJson satisfies ComoJson<
  Esquemas['Arbol']
> as Esquemas['Arbol']

export const arbolCompletoMock = arbolCompletoJson satisfies ComoJson<
  Esquemas['Arbol']
> as Esquemas['Arbol']

// Árboles por código y colecciones por sector (los demás sectores no tienen árboles en el mock).
export const arbolesMockPorCodigo: Record<string, Esquemas['Arbol']> = {
  [arbolRealMock.codigo]: arbolRealMock,
  [arbolCompletoMock.codigo]: arbolCompletoMock,
}

export const arbolesMockPorSector: Record<number, ArbolColeccion> = {
  1: arbolesSector1Mock,
}

// Administración (contrato 0.11.0): sesión y listado para placas, solo de prueba
export const arbolesParaPlacasMock = placasAdminJson satisfies ComoJson<
  Esquemas['ArbolesParaPlacas']
> as Esquemas['ArbolesParaPlacas']

const DURACION_TOKEN_MOCK_MS = 60 * 60 * 1000
const USUARIO_MOCK = 'admin-de-prueba'

export const tokenDeAdminMock = (): Esquemas['TokenDeAdmin'] => ({
  token: 'token-de-prueba',
  expira_en: new Date(Date.now() + DURACION_TOKEN_MOCK_MS).toISOString(),
  usuario: USUARIO_MOCK,
})

export const sesionDeAdminMock: Esquemas['SesionDeAdmin'] = {
  es_admin: true,
  usuario: USUARIO_MOCK,
}
