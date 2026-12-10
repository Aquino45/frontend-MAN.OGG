import { describe, expect, it } from 'vitest'
import { topPorValor } from './top'

const especie = (nombreComun: string, valor: number | null) => ({
  nombreComun,
  nombreCientifico: null,
  valor,
})
const nombres = (filas: ReturnType<typeof especie>[], cuantas = 10) =>
  topPorValor(filas, (fila) => fila.valor, cuantas).map((fila) => fila.nombreComun)

describe('topPorValor', () => {
  it('con más de 10 deja las 10 de mayor valor, de mayor a menor', () => {
    const filas = Array.from({ length: 12 }, (_, i) => especie(`E${i + 1}`, i + 1))
    expect(nombres(filas)).toEqual(['E12', 'E11', 'E10', 'E9', 'E8', 'E7', 'E6', 'E5', 'E4', 'E3'])
  })

  it('con menos de 10 las deja todas, ordenadas', () => {
    expect(nombres([especie('Palma', 2), especie('Molle', 5)])).toEqual(['Molle', 'Palma'])
  })

  it('en un empate ordena por nombre', () => {
    expect(nombres([especie('Palma', 3), especie('Molle', 3)])).toEqual(['Molle', 'Palma'])
  })

  it('«No identificado» no entra aunque tenga el valor máximo, ni quita un cupo', () => {
    const filas = [
      especie('No identificado', 99),
      ...Array.from({ length: 11 }, (_, i) => especie(`E${i + 1}`, i + 1)),
    ]
    const top = nombres(filas)
    expect(top).toHaveLength(10)
    expect(top).not.toContain('No identificado')
    expect(top[0]).toBe('E11')
  })

  it('tampoco entra en un empate, aunque haya cupo de sobra', () => {
    expect(nombres([especie('Molle', 3), especie('No identificado', 3)])).toEqual(['Molle'])
  })

  it('«Por verificar» como nombre científico tampoco entra', () => {
    const porVerificar = { nombreComun: null, nombreCientifico: 'Por verificar', valor: 50 }
    expect(topPorValor([porVerificar], (fila) => fila.valor, 10)).toEqual([])
  })

  it('quita las especies sin dato, pero el 0 es un dato', () => {
    const filas = [especie('Palma', null), especie('Molle', 0), especie('Pino', Number.NaN)]
    expect(nombres(filas)).toEqual(['Molle'])
  })

  it('con la lista vacía no devuelve nada', () => {
    expect(nombres([])).toEqual([])
  })

  it('no cambia la lista que recibe', () => {
    const filas = [especie('Palma', 2), especie('Molle', 5)]
    nombres(filas)
    expect(filas[0].nombreComun).toBe('Palma')
  })
})
