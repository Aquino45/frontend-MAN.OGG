import { describe, expect, it } from 'vitest'
import {
  ROTURA_FRAGMENTOS,
  ROTURA_GIRO_MAX_GRADOS,
  ROTURA_RETARDO_MAX_MS,
} from '@/config/transicionEasterEgg'
import { generarRotura, type Punto } from './rotura'

// Un azar repetible (LCG) para que los tests no dependan de Math.random
function azarRepetible(semilla: number) {
  let estado = semilla
  return () => {
    estado = (estado * 1664525 + 1013904223) % 4294967296
    return estado / 4294967296
  }
}

const area = (puntos: Punto[]) =>
  Math.abs(
    puntos.reduce((suma, [x, y], i) => {
      const [x2, y2] = puntos[(i + 1) % puntos.length]
      return suma + (x * y2 - x2 * y)
    }, 0),
  ) / 2

const IMPACTOS: Punto[] = [
  [50, 50],
  [20, 30],
  [90, 85],
  [3, 97],
]

describe('rotura de vidrio: fragmentos poligonales', () => {
  it.each(IMPACTOS)(
    'con el impacto en (%s, %s) hay exactamente ROTURA_FRAGMENTOS polígonos',
    (x, y) => {
      const { fragmentos } = generarRotura(ROTURA_FRAGMENTOS, [x, y], azarRepetible(1))
      expect(fragmentos).toHaveLength(ROTURA_FRAGMENTOS)
      for (const fragmento of fragmentos) {
        expect(fragmento.puntos.length).toBeGreaterThanOrEqual(3)
        for (const [px, py] of fragmento.puntos) {
          expect(px).toBeGreaterThanOrEqual(-1e-6)
          expect(px).toBeLessThanOrEqual(100 + 1e-6)
          expect(py).toBeGreaterThanOrEqual(-1e-6)
          expect(py).toBeLessThanOrEqual(100 + 1e-6)
        }
      }
    },
  )

  it.each(IMPACTOS)(
    'los fragmentos cubren toda la pantalla sin huecos ni encimarse (impacto %s, %s)',
    (x, y) => {
      const { fragmentos } = generarRotura(ROTURA_FRAGMENTOS, [x, y], azarRepetible(7))
      const total = fragmentos.reduce((suma, fragmento) => suma + area(fragmento.puntos), 0)
      expect(total).toBeCloseTo(100 * 100, 3)
    },
  )

  it('la rejilla es irregular: los fragmentos no miden todos lo mismo', () => {
    const { fragmentos } = generarRotura(ROTURA_FRAGMENTOS, [50, 50], azarRepetible(3))
    const areas = fragmentos.map((fragmento) => area(fragmento.puntos))
    expect(Math.max(...areas) / Math.min(...areas)).toBeGreaterThan(2)
  })

  it('con otro azar la rotura sale distinta; con el mismo azar sale igual', () => {
    const a = generarRotura(ROTURA_FRAGMENTOS, [50, 50], azarRepetible(1))
    const b = generarRotura(ROTURA_FRAGMENTOS, [50, 50], azarRepetible(2))
    const c = generarRotura(ROTURA_FRAGMENTOS, [50, 50], azarRepetible(1))
    expect(JSON.stringify(a)).not.toBe(JSON.stringify(b))
    expect(JSON.stringify(a)).toBe(JSON.stringify(c))
  })

  it('los fragmentos de adentro nacen en el punto de impacto', () => {
    const { fragmentos } = generarRotura(ROTURA_FRAGMENTOS, [30, 60], azarRepetible(5))
    const conImpacto = fragmentos.filter((fragmento) =>
      fragmento.puntos.some(([x, y]) => Math.abs(x - 30) < 1e-9 && Math.abs(y - 60) < 1e-9),
    )
    expect(conImpacto).toHaveLength(ROTURA_FRAGMENTOS / 2)
  })

  it('cada fragmento se desplaza un poco, rota ligeramente y se desvanece con retardo de 0 a ROTURA_RETARDO_MAX_MS', () => {
    const { fragmentos } = generarRotura(ROTURA_FRAGMENTOS, [50, 50], azarRepetible(9))
    for (const fragmento of fragmentos) {
      expect(fragmento.retardoMs).toBeGreaterThanOrEqual(0)
      expect(fragmento.retardoMs).toBeLessThanOrEqual(ROTURA_RETARDO_MAX_MS)
      expect(Math.abs(fragmento.giroGrados)).toBeLessThanOrEqual(ROTURA_GIRO_MAX_GRADOS)
      expect(Number.isFinite(fragmento.desplazaVw)).toBe(true)
      expect(Number.isFinite(fragmento.desplazaVh)).toBe(true)
    }
    expect(new Set(fragmentos.map((f) => f.retardoMs)).size).toBeGreaterThanOrEqual(5)
    expect(Math.min(...fragmentos.map((f) => f.retardoMs))).toBe(0)
  })

  it('las grietas son líneas dentro de la pantalla que parten del impacto', () => {
    const { grietas } = generarRotura(ROTURA_FRAGMENTOS, [50, 50], azarRepetible(4))
    expect(grietas.length).toBeGreaterThanOrEqual(ROTURA_FRAGMENTOS / 2)
    for (const linea of grietas) {
      expect(linea.length).toBeGreaterThanOrEqual(2)
      for (const [x, y] of linea) {
        expect(x).toBeGreaterThanOrEqual(-1e-6)
        expect(x).toBeLessThanOrEqual(100 + 1e-6)
        expect(y).toBeGreaterThanOrEqual(-1e-6)
        expect(y).toBeLessThanOrEqual(100 + 1e-6)
      }
    }
  })

  it('un impacto fuera de la pantalla se lleva adentro, sin romper la rejilla', () => {
    const { fragmentos } = generarRotura(ROTURA_FRAGMENTOS, [-20, 140], azarRepetible(2))
    const total = fragmentos.reduce((suma, fragmento) => suma + area(fragmento.puntos), 0)
    expect(total).toBeCloseTo(100 * 100, 3)
  })
})
