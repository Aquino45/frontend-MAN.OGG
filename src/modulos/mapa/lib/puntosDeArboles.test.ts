import { describe, expect, it } from 'vitest'
import type { ArbolFeature } from '@/api/cliente'
import { MAPA_PASOS_CASCADA } from '@/config/constantes'
import { arbolesSector1Mock } from '@/mocks'
import { puntosDeArboles } from './puntosDeArboles'

const ARBOLES = arbolesSector1Mock.features
const CON_UBICACION = ARBOLES.find((arbol) => arbol.geometry !== null) as ArbolFeature

describe('puntosDeArboles', () => {
  it('deja fuera los árboles sin ubicación', () => {
    const puntos = puntosDeArboles([{ ...CON_UBICACION, geometry: null }, CON_UBICACION])
    expect(puntos).toHaveLength(1)
    expect(puntos[0].posicion).toEqual(CON_UBICACION.geometry?.coordinates)
  })

  it('pone los destacados al final (lo último que se dibuja queda encima) sin cambiar el resto del orden', () => {
    const puntos = puntosDeArboles(ARBOLES)
    const destacados = puntos.map((punto) => punto.arbol.destacado)
    expect(destacados.lastIndexOf(false)).toBeLessThan(destacados.indexOf(true))
    const comunes = ARBOLES.filter((arbol) => !arbol.properties.destacado)
    expect(puntos.slice(0, comunes.length).map((punto) => punto.arbol.codigo)).toEqual(
      comunes.map((arbol) => arbol.properties.codigo),
    )
  })

  it('el paso de la cascada sube de a uno y se queda en el tope', () => {
    const muchos = Array.from({ length: MAPA_PASOS_CASCADA + 5 }, (_, indice) => ({
      ...CON_UBICACION,
      properties: { ...CON_UBICACION.properties, codigo: `B-${indice}`, destacado: false },
    }))
    const pasos = puntosDeArboles(muchos).map((punto) => punto.paso)
    expect(pasos.slice(0, 3)).toEqual([0, 1, 2])
    expect(Math.max(...pasos)).toBe(MAPA_PASOS_CASCADA)
  })
})
