/* eslint-disable react-refresh/only-export-components -- auxiliar de pruebas, no es un módulo de la app */
// Lo que comparten los tests de la vista de Cifras: los árboles de prueba, el montaje y las ayudas.
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, vi } from 'vitest'
import {
  obtenerArbolesDeSector,
  obtenerSectores,
  type ArbolColeccion,
  type ArbolFeature,
} from '@/api/cliente'
import { invalidarCacheCampus } from '@/compartido/cacheCampus'
import { TEXTOS_BLOQUES_CIFRAS } from '@/config/tablero'
import { sectoresMock } from '@/mocks'
import { arbolDePrueba } from '../lib/fabricasDePrueba'
import { VistaCifras } from './VistaCifras'

export const obtenerSectoresFalso = vi.mocked(obtenerSectores)
export const obtenerArbolesFalso = vi.mocked(obtenerArbolesDeSector)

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
  })
  afterEach(() => {
    obtenerSectoresFalso.mockReset()
    obtenerArbolesFalso.mockReset()
  })
}
