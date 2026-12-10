// Árboles armados para los tests del resaltado por especie: varias especies con más de un ejemplar. Son datos
// de prueba con la forma del contrato (se parten del mock del sector 1), no datos del censo.
import type { ArbolFeature } from '@/api/cliente'
import { arbolesSector1Mock } from '@/mocks'

const BASE = arbolesSector1Mock.features[0]

export const ESPECIE_MOLLE = { comun: 'Molle', cientifico: 'Schinus molle', clave: 'schinus molle' }
export const ESPECIE_HUARANGO = {
  comun: 'Huarango',
  cientifico: 'Prosopis pallida',
  clave: 'prosopis pallida',
}

export function arbolDePrueba(
  codigo: string,
  nombreComun: string | null,
  nombreCientifico: string | null,
  posicion: [number, number] | null = [-76.9, -11.9],
): ArbolFeature {
  return {
    ...BASE,
    id: codigo,
    geometry: posicion === null ? null : { type: 'Point', coordinates: posicion },
    properties: {
      ...BASE.properties,
      codigo,
      nombre_comun: nombreComun,
      nombre_cientifico: nombreCientifico,
      destacado: false,
      motivo_destacado: null,
    },
  }
}

// 3 molles (uno sin ubicación), 2 huarangos y un árbol sin nombre
export function arbolesDeVariasEspecies(): ArbolFeature[] {
  const { comun: molle, cientifico: cMolle } = ESPECIE_MOLLE
  const { comun: huarango, cientifico: cHuarango } = ESPECIE_HUARANGO
  return [
    arbolDePrueba('T-M1', molle, cMolle, [-76.9, -11.9]),
    arbolDePrueba('T-H1', huarango, cHuarango, [-76.89, -11.9]),
    arbolDePrueba('T-M2', molle, cMolle, [-76.9, -11.89]),
    arbolDePrueba('T-SN', null, null, [-76.88, -11.89]),
    arbolDePrueba('T-H2', huarango, cHuarango, [-76.89, -11.89]),
    arbolDePrueba('T-M3', molle, cMolle, null),
  ]
}
