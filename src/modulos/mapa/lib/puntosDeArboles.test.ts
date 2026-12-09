import { describe, expect, it } from 'vitest'
import type { ArbolFeature } from '@/api/cliente'
import { MAPA_PASOS_CASCADA } from '@/config/constantes'
import { arbolesSector1Mock } from '@/mocks'
import { arbolesDeVariasEspecies, ESPECIE_MOLLE } from './arbolesDePrueba'
import { puntosDeArboles } from './puntosDeArboles'

const ARBOLES = arbolesSector1Mock.features
const CON_UBICACION = ARBOLES.find((arbol) => arbol.geometry !== null) as ArbolFeature

describe('puntosDeArboles', () => {
  it('deja fuera los árboles sin ubicación', () => {
    const puntos = puntosDeArboles([{ ...CON_UBICACION, geometry: null }, CON_UBICACION])
    expect(puntos).toHaveLength(1)
    expect(puntos[0].posicion).toEqual(CON_UBICACION.geometry?.coordinates)
  })

  it('sin especie elegida ningún punto va resaltado y el orden no cambia', () => {
    const puntos = puntosDeArboles(arbolesDeVariasEspecies())
    expect(puntos.every((punto) => !punto.deEspecieResaltada)).toBe(true)
    expect(puntos.map((punto) => punto.arbol.codigo)).toEqual([
      'T-M1',
      'T-H1',
      'T-M2',
      'T-SN',
      'T-H2',
    ])
  })

  it('marca todos los árboles con ubicación de la especie elegida', () => {
    const puntos = puntosDeArboles(arbolesDeVariasEspecies(), ESPECIE_MOLLE.clave)
    const marcados = puntos.filter((punto) => punto.deEspecieResaltada).map((p) => p.arbol.codigo)
    expect(marcados.sort()).toEqual(['T-M1', 'T-M2'])
  })

  it('pone los de la especie elegida al final (lo último que se dibuja queda encima) sin cambiar el resto del orden', () => {
    const puntos = puntosDeArboles(arbolesDeVariasEspecies(), ESPECIE_MOLLE.clave)
    expect(puntos.map((punto) => punto.arbol.codigo)).toEqual([
      'T-H1',
      'T-SN',
      'T-H2',
      'T-M1',
      'T-M2',
    ])
  })

  it('una especie que no está en el sector no marca nada', () => {
    const puntos = puntosDeArboles(arbolesDeVariasEspecies(), 'no existe')
    expect(puntos.some((punto) => punto.deEspecieResaltada)).toBe(false)
  })

  it('el destacado de la API ya no cambia el dibujo', () => {
    const destacado = {
      ...CON_UBICACION,
      properties: { ...CON_UBICACION.properties, destacado: true },
    }
    const puntos = puntosDeArboles([destacado, ...ARBOLES.slice(1)])
    expect(puntos[0].arbol.codigo).toBe(CON_UBICACION.properties.codigo)
    expect(puntos.some((punto) => punto.deEspecieResaltada)).toBe(false)
  })

  it('el paso de la cascada sube de a uno y se queda en el tope', () => {
    const muchos = Array.from({ length: MAPA_PASOS_CASCADA + 5 }, (_, indice) => ({
      ...CON_UBICACION,
      properties: { ...CON_UBICACION.properties, codigo: `B-${indice}` },
    }))
    const pasos = puntosDeArboles(muchos).map((punto) => punto.paso)
    expect(pasos.slice(0, 3)).toEqual([0, 1, 2])
    expect(Math.max(...pasos)).toBe(MAPA_PASOS_CASCADA)
  })
})
