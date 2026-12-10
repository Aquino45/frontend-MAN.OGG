// Lo que comparten los tests de la vista de Cifras: los árboles de prueba, el montaje y las ayudas.
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, vi } from 'vitest'
import {
  obtenerArbolesDeSector,
  obtenerConteos,
  obtenerSectores,
  type ArbolColeccion,
  type ArbolFeature,
} from '@/api/cliente'
import { invalidarCacheCampus } from '@/compartido/cacheCampus'
import { filaDeConteo } from '@/compartido/conteosDePrueba'
import { TEXTOS_BLOQUES_CIFRAS } from '@/config/tablero'
import { sectoresMock } from '@/mocks'
import { arbolDePrueba } from '../lib/fabricasDePrueba'
import { VistaCifras } from './VistaCifras'

export const obtenerSectoresFalso = vi.mocked(obtenerSectores)
export const obtenerArbolesFalso = vi.mocked(obtenerArbolesDeSector)
export const obtenerConteosFalso = vi.mocked(obtenerConteos)

// Los conteos de /conteos (de ellos salen los totales): 7 vivos (1 sin ubicar), 10 muertos y 1 en revisión.
// Molle 3 vivos, Palma real 2, Huarango 1 y «No identificado» 1 (sin árboles en la lista).
export const FILAS_DE_CONTEOS = [
  filaDeConteo(1, 'Molle', 'Schinus molle', { vivosPublicados: 1, sinUbicar: 1, muertos: 2 }),
  filaDeConteo(1, 'Palma real', 'Roystonea regia', { vivosPublicados: 2 }),
  filaDeConteo(2, 'Molle', 'Schinus molle', { vivosPublicados: 1, enRevision: 1 }),
  filaDeConteo(2, 'Huarango', 'Prosopis pallida', { vivosPublicados: 1, muertos: 3 }),
  filaDeConteo(2, 'No identificado', 'Por verificar', { vivosPublicados: 1, muertos: 5 }),
]

// Molle: 2 ejemplares (alturas 12 y 9, CO₂ simulado 800 y 30 000 kg). Palma: 2 (una medida, 5,5 m).
// Huarango: 1 sin medidas ni CO₂. Uno más no tiene nombre.
const ARBOLES_POR_SECTOR: Record<number, ArbolFeature[]> = {
  1: [
    arbolDePrueba('S01-A001', {
      nombre_comun: 'Molle',
      nombre_cientifico: 'Schinus molle',
      dap_cm: 392,
      altura_total_m: 12,
      co2_almacenado_kg: 800,
      co2_simulado: true,
    }),
    arbolDePrueba('S01-A002', {
      nombre_comun: 'Palma real',
      nombre_cientifico: 'Roystonea regia',
      dap_cm: 75,
      altura_total_m: 5.5,
      co2_almacenado_kg: 200,
    }),
    arbolDePrueba('S01-A003', { nombre_cientifico: 'Roystonea regia' }),
  ],
  2: [
    arbolDePrueba('S02-A001', {
      nombre_comun: 'Molle',
      nombre_cientifico: 'Schinus molle',
      dap_cm: 422,
      altura_total_m: 9,
      co2_almacenado_kg: 30_000,
      co2_simulado: true,
    }),
    arbolDePrueba('S02-A002', { nombre_comun: 'Huarango', nombre_cientifico: 'Prosopis pallida' }),
    arbolDePrueba('S02-A003'),
  ],
}

const coleccion = (sectorId: number): ArbolColeccion => ({
  type: 'FeatureCollection',
  features: ARBOLES_POR_SECTOR[sectorId] ?? [],
})

export function ver(ruta = '/cifras') {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <VistaCifras />
    </MemoryRouter>,
  )
}

export const esperarCifras = () =>
  screen.findByRole('region', { name: TEXTOS_BLOQUES_CIFRAS.resumen.titulo })
export const bloque = (titulo: string) => screen.getByRole('region', { name: titulo })

export function prepararApi() {
  beforeEach(() => {
    invalidarCacheCampus()
    obtenerSectoresFalso.mockResolvedValue(sectoresMock)
    obtenerArbolesFalso.mockImplementation(async (sectorId) => coleccion(sectorId))
    obtenerConteosFalso.mockResolvedValue({ filas: FILAS_DE_CONTEOS })
  })
  afterEach(() => {
    obtenerSectoresFalso.mockReset()
    obtenerArbolesFalso.mockReset()
    obtenerConteosFalso.mockReset()
  })
}
