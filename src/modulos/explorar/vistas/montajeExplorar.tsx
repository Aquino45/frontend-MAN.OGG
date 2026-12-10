/* eslint-disable react-refresh/only-export-components -- auxiliar de pruebas, no es un módulo de la app */
// Montaje compartido de las pruebas de la página «Especies»: árboles de prueba, la API simulada y
// los auxiliares para mirar la lista y la URL. Cada archivo de pruebas declara su propio vi.mock
// de '@/api/cliente'.
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter, useLocation, useNavigate, useNavigationType } from 'react-router'
import { vi } from 'vitest'
import {
  obtenerArbolesDeSector,
  obtenerConteos,
  obtenerSectores,
  type ArbolColeccion,
  type ArbolFeature,
  type ArbolResumen,
} from '@/api/cliente'
import { invalidarCacheCampus } from '@/compartido/cacheCampus'
import { filaDeConteo } from '@/compartido/conteosDePrueba'
import { RUTAS } from '@/config/constantes'
import { sectoresMock } from '@/mocks'
import { VistaExplorar } from './VistaExplorar'

export const obtenerSectoresFalso = vi.mocked(obtenerSectores)
export const obtenerArbolesFalso = vi.mocked(obtenerArbolesDeSector)
export const obtenerConteosFalso = vi.mocked(obtenerConteos)

// Las mismas cuatro tarjetas que `ARBOLES_POR_SECTOR`, ahora desde /conteos (la página ya no pide árboles)
export const FILAS_DE_CONTEOS = [
  filaDeConteo(1, 'Palma real', 'Roystonea regia', { vivosPublicados: 2 }),
  filaDeConteo(1, 'Molle', 'Schinus molle', { vivosPublicados: 1, muertos: 4 }),
  filaDeConteo(2, 'Huarango', 'Prosopis pallida', { vivosPublicados: 1, sinUbicar: 1 }),
  filaDeConteo(2, 'Álamo', null, { vivosPublicados: 1 }),
]

export function feature(codigo: string, cambios: Partial<ArbolResumen> = {}): ArbolFeature {
  const propiedades: ArbolResumen = {
    codigo,
    uid: `uid-${codigo}`,
    sector: Number(codigo.slice(1, 3)),
    nombre_comun: null,
    nombre_cientifico: null,
    estado_general: null,
    foto_miniatura_url: null,
    destacado: false,
    motivo_destacado: null,
    co2_almacenado_kg: null,
    co2_captura_anual_kg: null,
    co2_simulado: false,
    dap_cm: null,
    altura_total_m: null,
    origen: null,
    ...cambios,
  }
  return { type: 'Feature', id: codigo, geometry: null, properties: propiedades } as ArbolFeature
}

// Cuatro tarjetas: S1 Palma real (2) y Molle; S2 Huarango (2, una sola tarjeta) y Álamo (sin científico)
const ARBOLES_POR_SECTOR: Record<number, ArbolFeature[]> = {
  1: [
    feature('S01-A002', { nombre_comun: 'Palma real', nombre_cientifico: 'Roystonea regia' }),
    feature('S01-A001', { nombre_comun: 'Molle', nombre_cientifico: 'Schinus molle' }),
    feature('S01-A003', { nombre_comun: 'Palma real', nombre_cientifico: 'Roystonea regia' }),
  ],
  2: [
    feature('S02-A001', {
      nombre_comun: 'Huarango',
      nombre_cientifico: 'Prosopis pallida',
      destacado: true,
    }),
    feature('S02-A002', { nombre_comun: 'Álamo' }),
    feature('S02-A003', { nombre_comun: 'Huarango', nombre_cientifico: 'Prosopis pallida' }),
    feature('S02-A004'),
  ],
}

export function coleccion(sectorId: number): ArbolColeccion {
  return { type: 'FeatureCollection', features: ARBOLES_POR_SECTOR[sectorId] ?? [] }
}

function Sonda() {
  const { pathname, search } = useLocation()
  const navegar = useNavigate()
  const tipo = useNavigationType()
  return (
    <>
      <span data-testid="url">{`${pathname}${search}`}</span>
      <span data-testid="tipo-navegacion">{tipo}</span>
      <button type="button" onClick={() => navegar(-1)}>
        atrás-prueba
      </button>
    </>
  )
}

export function ver(url: string = RUTAS.especies) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <VistaExplorar />
      <Sonda />
    </MemoryRouter>,
  )
}

export const urlActual = () => screen.getByTestId('url').textContent
export const tipoNavegacion = () => screen.getByTestId('tipo-navegacion').textContent
export const lista = () => screen.getByRole('list')
export const filas = () => within(lista()).getAllByRole('listitem')
export const contador = () => document.querySelector('.explorar__contador') as HTMLElement
// Nombre común (o científico, o «Sin dato») de cada tarjeta, en el orden en que se ven
export const nombresVisibles = () =>
  filas().map((fila) => fila.querySelector('.explorar-especie__nombre')?.textContent ?? '')

export async function esperarLista() {
  await screen.findByRole('list')
}

// Deja la API simulada con los sectores del mock y los árboles de `ARBOLES_POR_SECTOR`
export function prepararApi() {
  invalidarCacheCampus()
  obtenerSectoresFalso.mockResolvedValue(sectoresMock)
  obtenerArbolesFalso.mockImplementation(async (sectorId) => coleccion(sectorId))
  obtenerConteosFalso.mockResolvedValue({ filas: FILAS_DE_CONTEOS })
}

export function reiniciarApi() {
  obtenerSectoresFalso.mockReset()
  obtenerArbolesFalso.mockReset()
  obtenerConteosFalso.mockReset()
}
