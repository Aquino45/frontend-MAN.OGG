import { describe, expect, it } from 'vitest'
import { TEXTOS_ESPECIE, TEXTOS_PANEL } from '@/config/constantes'
import { nombreAccesibleArbol } from './textosArbol'

describe('nombreAccesibleArbol', () => {
  it('une el código y el nombre común', () => {
    expect(
      nombreAccesibleArbol(
        { codigo: 'S01-A001', nombre_comun: 'Molle' },
        TEXTOS_PANEL.sinNombreComun,
      ),
    ).toBe('S01-A001, Molle')
  })

  it('sin nombre común dice «especie sin dato»', () => {
    expect(
      nombreAccesibleArbol({ codigo: 'S01-A015', nombre_comun: null }, TEXTOS_PANEL.sinNombreComun),
    ).toBe('S01-A015, especie sin dato')
  })

  it('un árbol de la especie seleccionada lo dice, para que no dependa de la estrella', () => {
    expect(
      nombreAccesibleArbol(
        { codigo: 'S01-A012', nombre_comun: 'Huarango' },
        TEXTOS_PANEL.sinNombreComun,
        true,
      ),
    ).toBe(`S01-A012, Huarango. ${TEXTOS_ESPECIE.seleccionada}`)
  })

  it('ya no repite el motivo del destacado de la API', () => {
    const arbol = {
      codigo: 'S01-A012',
      nombre_comun: 'Huarango',
      destacado: true,
      motivo_destacado: 'Copa más amplia',
    }
    expect(nombreAccesibleArbol(arbol, TEXTOS_PANEL.sinNombreComun)).toBe('S01-A012, Huarango')
  })
})
