// Árboles armados para los tests de la cartilla por especie: varias medidas por especie para comprobar
// promedios, rangos y sumas. Son datos de prueba con la forma del contrato (se parten del mock del sector 1),
// no datos del censo.
import type { ArbolFeature } from '@/api/cliente'
import { arbolesSector1Mock } from '@/mocks'

const BASE = arbolesSector1Mock.features[0]

interface Opciones {
  altura?: number | null
  co2?: number | null
  simulado?: boolean
  miniatura?: string | null
}

export function arbolDeEspecie(
  codigo: string,
  nombreComun: string | null,
  nombreCientifico: string | null,
  { altura = null, co2 = null, simulado = false, miniatura = null }: Opciones = {},
): ArbolFeature {
  return {
    ...BASE,
    id: codigo,
    properties: {
      ...BASE.properties,
      codigo,
      nombre_comun: nombreComun,
      nombre_cientifico: nombreCientifico,
      altura_total_m: altura,
      co2_almacenado_kg: co2,
      co2_simulado: simulado,
      foto_miniatura_url: miniatura,
      destacado: false,
      motivo_destacado: null,
    },
  }
}

// Molle: alturas 10 y 12 (y un árbol sin medir), CO₂ 100 (simulado) y 50 (real) y un árbol sin CO₂.
// Huarango: un solo árbol, sin medidas.
export function arbolesDeVariasEspecies(): ArbolFeature[] {
  return [
    arbolDeEspecie('T-M1', 'Molle', 'Schinus molle', { altura: 10, co2: 100, simulado: true }),
    arbolDeEspecie('T-H1', 'Huarango', 'Prosopis pallida'),
    arbolDeEspecie('T-M2', 'Molle', 'Schinus molle', { altura: 12, co2: 50 }),
    arbolDeEspecie('T-M3', 'Molle', 'Schinus molle', {
      miniatura: 'https://fotos.prueba.invalid/molle.jpg',
    }),
  ]
}
