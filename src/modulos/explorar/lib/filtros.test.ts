import { describe, expect, it } from 'vitest'
import {
  FILTROS_VACIOS,
  escribirFiltros,
  hayFiltros,
  leerFiltros,
  normalizarTexto,
  type FiltrosExplorar,
} from './filtros'

const con = (cambios: Partial<FiltrosExplorar>): FiltrosExplorar => ({
  ...FILTROS_VACIOS,
  ...cambios,
})

describe('normalizarTexto', () => {
  it('ignora mayúsculas, tildes y espacios de los bordes', () => {
    expect(normalizarTexto('  ÁLAMO ')).toBe('alamo')
    expect(normalizarTexto('Árbol Ñandú')).toBe('arbol nandu')
  })
})

describe('leerFiltros y escribirFiltros', () => {
  it('una URL sin parámetros da los filtros vacíos y se escribe como cadena vacía', () => {
    expect(leerFiltros('')).toEqual(FILTROS_VACIOS)
    expect(escribirFiltros(FILTROS_VACIOS)).toBe('')
  })

  it('lee la búsqueda, el sector y el origen, y nada más', () => {
    expect(leerFiltros('?q=molle&sector=2&origen=ejemplo')).toEqual({
      busqueda: 'molle',
      sectorId: 2,
      origen: 'ejemplo',
    })
    expect(Object.keys(FILTROS_VACIOS).sort()).toEqual(['busqueda', 'origen', 'sectorId'])
  })

  it('los parámetros de los filtros que ya no existen se ignoran, sin fallar', () => {
    expect(leerFiltros('?estado=Regular&destacados=1&sector=1')).toEqual(con({ sectorId: 1 }))
    expect(escribirFiltros(leerFiltros('?estado=Regular&destacados=1&sector=1'))).toBe('?sector=1')
  })

  it('escribir y volver a leer reproduce el mismo estado (también con tildes y espacios)', () => {
    const filtros = con({ busqueda: 'palma real ñ', sectorId: 3, origen: 'campo' })
    const consulta = escribirFiltros(filtros)
    expect(consulta.startsWith('?')).toBe(true)
    expect(leerFiltros(consulta)).toEqual(filtros)
  })

  it('los valores inválidos se ignoran', () => {
    expect(leerFiltros('?sector=abc&origen=otro')).toEqual(FILTROS_VACIOS)
  })

  it('solo escribe lo que está activo', () => {
    expect(escribirFiltros(con({ sectorId: 1 }))).toBe('?sector=1')
  })
})

describe('hayFiltros', () => {
  it('es falso sin filtros y verdadero con cualquiera', () => {
    expect(hayFiltros(FILTROS_VACIOS)).toBe(false)
    expect(hayFiltros(con({ busqueda: '  ' }))).toBe(false)
    expect(hayFiltros(con({ busqueda: 'a' }))).toBe(true)
    expect(hayFiltros(con({ sectorId: 1 }))).toBe(true)
    expect(hayFiltros(con({ origen: 'campo' }))).toBe(true)
  })
})
