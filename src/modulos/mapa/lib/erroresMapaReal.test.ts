import { describe, expect, it } from 'vitest'
import {
  SATELITE_ESPERA_REINTENTO_MS,
  SATELITE_ESTADOS_CLAVE_RECHAZADA,
  SATELITE_FUENTE_IMAGEN,
  SATELITE_FUENTE_SECTORES,
} from '@/config/satelite'
import { clasificarFalloDeTesela, esDeTeselaBase, esperaDeReintentoMs } from './erroresMapaReal'

describe('clasificarFalloDeTesela', () => {
  it.each(SATELITE_ESTADOS_CLAVE_RECHAZADA)('un %i es la clave rechazada', (estado) => {
    expect(clasificarFalloDeTesela({ status: estado })).toBe('rechazada')
  })

  it.each([
    ['un error del servidor', { status: 500 }],
    ['demasiados pedidos', { status: 429 }],
    ['un corte de red (sin respuesta)', { status: 0 }],
    ['un error sin estado', new Error('no se pudo decodificar')],
    ['nada', undefined],
  ])('%s es pasajero: se puede volver a pedir', (_caso, error) => {
    expect(clasificarFalloDeTesela(error)).toBe('pasajera')
  })
})

describe('esperaDeReintentoMs', () => {
  it('crece al doble en cada reintento', () => {
    expect([0, 1, 2, 3].map(esperaDeReintentoMs)).toEqual([
      SATELITE_ESPERA_REINTENTO_MS,
      SATELITE_ESPERA_REINTENTO_MS * 2,
      SATELITE_ESPERA_REINTENTO_MS * 4,
      SATELITE_ESPERA_REINTENTO_MS * 8,
    ])
  })
})

describe('esDeTeselaBase', () => {
  it('reconoce los eventos de una tesela de la imagen de fondo', () => {
    expect(esDeTeselaBase({ tile: {}, sourceId: SATELITE_FUENTE_IMAGEN })).toBe(true)
  })

  it('no lo son los de otra fuente ni los que no traen tesela', () => {
    expect(esDeTeselaBase({ tile: {}, sourceId: SATELITE_FUENTE_SECTORES })).toBe(false)
    expect(esDeTeselaBase({ sourceId: SATELITE_FUENTE_IMAGEN })).toBe(false)
    expect(esDeTeselaBase({})).toBe(false)
    expect(esDeTeselaBase(null)).toBe(false)
  })
})
