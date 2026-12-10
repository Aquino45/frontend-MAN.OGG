import { describe, expect, it } from 'vitest'
import type { ArbolFeature } from '@/api/cliente'
import { arbolesSector1Mock, sectoresMock } from '@/mocks'
import { claveDeEspecie } from '@/compartido/especiesPorZona'
import { calcularCifras } from './cifras'

// Árbol mínimo con la forma del contrato; solo cambian los campos que importan a cada caso.
function arbol(
  codigo: string,
  propiedades: {
    sector?: number
    nombre_cientifico?: string | null
    nombre_comun?: string | null
  } = {},
): ArbolFeature {
  return {
    type: 'Feature',
    id: codigo,
    geometry: null,
    properties: {
      codigo,
      uid: `uid-${codigo}`,
      sector: propiedades.sector ?? 1,
      nombre_comun: propiedades.nombre_comun ?? null,
      nombre_cientifico: propiedades.nombre_cientifico ?? null,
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
    },
  }
}

describe('calcularCifras', () => {
  it('con listas vacías todo da cero', () => {
    expect(calcularCifras([], [])).toEqual({
      totalArboles: 0,
      sectores: 0,
      especiesIdentificadas: 0,
    })
  })

  it('el total son todos los árboles que trae la API', () => {
    const arboles = [arbol('A1'), arbol('A2'), arbol('A3')]
    expect(calcularCifras([], arboles).totalArboles).toBe(3)
  })

  it('cuenta los sectores recibidos', () => {
    expect(calcularCifras(sectoresMock.features, []).sectores).toBe(sectoresMock.features.length)
  })

  it('cuenta cada especie una sola vez aunque se repita', () => {
    const arboles = [
      arbol('A1', { nombre_cientifico: 'Schinus molle' }),
      arbol('A2', { nombre_cientifico: 'Schinus molle' }),
      arbol('A3', { nombre_cientifico: 'Roystonea regia' }),
    ]
    expect(calcularCifras([], arboles).especiesIdentificadas).toBe(2)
  })

  it('no cuenta los nombres nulos, vacíos ni en blanco', () => {
    const arboles = [
      arbol('A1', { nombre_cientifico: null }),
      arbol('A2', { nombre_cientifico: '' }),
      arbol('A3', { nombre_cientifico: '   ' }),
      arbol('A4', { nombre_cientifico: 'Schinus' }),
    ]
    expect(calcularCifras([], arboles).especiesIdentificadas).toBe(1)
  })

  it('recorta los espacios para decidir si dos nombres son el mismo', () => {
    const arboles = [
      arbol('A1', { nombre_cientifico: 'Schinus molle' }),
      arbol('A2', { nombre_cientifico: '  Schinus molle ' }),
    ]
    expect(calcularCifras([], arboles).especiesIdentificadas).toBe(1)
  })

  it('una especie sin nombre científico cuenta por su nombre común, igual que en Cifras', () => {
    const arboles = [
      arbol('A1', { nombre_cientifico: 'Schinus molle' }),
      arbol('A2', { nombre_cientifico: null, nombre_comun: 'Palma real' }),
      arbol('A3', { nombre_cientifico: null, nombre_comun: ' palma REAL ' }),
    ]
    expect(calcularCifras([], arboles).especiesIdentificadas).toBe(2)
  })

  it('con los árboles del mock del sector 1 coincide con lo que dicen los datos', () => {
    const arboles = arbolesSector1Mock.features
    const especies = new Set(arboles.map((feature) => claveDeEspecie(feature.properties)))
    especies.delete(null)
    const cifras = calcularCifras(sectoresMock.features, arboles)
    expect(cifras.totalArboles).toBe(arboles.length)
    expect(cifras.especiesIdentificadas).toBe(especies.size)
  })
})
