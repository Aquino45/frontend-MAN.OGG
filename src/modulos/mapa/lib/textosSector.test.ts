import { describe, expect, it } from 'vitest'
import { CONTEO_VACIO, type Conteo } from '@/compartido/conteos'
import { TEXTOS_MAPA } from '@/config/constantes'
import { lineasDeConteoSector, nombreAccesibleSector } from './textosSector'

const conteo = (vivos: number, muertos: number): Conteo => ({
  ...CONTEO_VACIO,
  vivos,
  vivosPublicados: vivos,
  muertos,
})

describe('lineasDeConteoSector: lo que se escribe en cada sector del mapa', () => {
  it('«N árboles» con el total = vivos + muertos y, si hay muertos, «(N muertos)» en una segunda línea', () => {
    expect(lineasDeConteoSector(conteo(3, 5))).toEqual(['8 árboles', '(5 muertos)'])
  })

  it('sin muertos, una sola línea y sin paréntesis', () => {
    expect(lineasDeConteoSector(conteo(118, 0))).toEqual(['118 árboles'])
  })

  it('singular y plural correctos', () => {
    expect(lineasDeConteoSector(conteo(1, 0))).toEqual(['1 árbol'])
    expect(lineasDeConteoSector(conteo(0, 1))).toEqual(['1 árbol', '(1 muerto)'])
    expect(lineasDeConteoSector(conteo(2, 2))).toEqual(['4 árboles', '(2 muertos)'])
  })

  it('un sector sin ningún árbol dice «Aún sin árboles registrados»', () => {
    expect(lineasDeConteoSector(CONTEO_VACIO)).toEqual([TEXTOS_MAPA.sinArboles])
  })

  it('sin conteos (cargando o con error) no hay líneas: nada de números engañosos', () => {
    expect(lineasDeConteoSector(null)).toEqual([])
  })

  it('nunca menciona «sin ubicar», aunque el conteo traiga el dato', () => {
    const texto = lineasDeConteoSector({ ...conteo(57, 45), sinUbicar: 56 }).join(' ')
    expect(texto).not.toMatch(/ubicar/i)
  })
})

describe('nombreAccesibleSector: el mismo texto que se ve', () => {
  const sector = { nombre: 'Sector 1', provisional: false }

  it('nombre y «N árboles (N muertos)», en una sola frase', () => {
    expect(nombreAccesibleSector(sector, conteo(3, 5))).toBe('Sector 1, 8 árboles (5 muertos)')
    expect(nombreAccesibleSector(sector, conteo(1, 0))).toBe('Sector 1, 1 árbol')
    expect(nombreAccesibleSector(sector, conteo(0, 1))).toBe('Sector 1, 1 árbol (1 muerto)')
  })

  it('un sector sin árboles lo dice con palabras, y si es provisional lo agrega', () => {
    expect(nombreAccesibleSector({ nombre: 'Sector 2', provisional: true }, CONTEO_VACIO)).toBe(
      `Sector 2, ${TEXTOS_MAPA.sinArboles}, ${TEXTOS_MAPA.limitesProvisionales}`,
    )
  })

  it('sin conteos solo dice el nombre (y si es provisional, eso)', () => {
    expect(nombreAccesibleSector(sector, null)).toBe('Sector 1')
    expect(nombreAccesibleSector({ nombre: 'Sector 2', provisional: true }, null)).toBe(
      `Sector 2, ${TEXTOS_MAPA.limitesProvisionales}`,
    )
  })
})
