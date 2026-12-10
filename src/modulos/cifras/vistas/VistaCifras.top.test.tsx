import { within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ArbolFeature } from '@/api/cliente'
import { filaDeConteo } from '@/compartido/conteosDePrueba'
import { ESPECIES_EN_EL_TOP, TEXTOS_BLOQUES_CIFRAS as T } from '@/config/tablero'
import { arbolDePrueba } from '../lib/fabricasDePrueba'
import {
  bloque,
  esperarCifras,
  obtenerArbolesFalso,
  obtenerConteosFalso,
  prepararApi,
  ver,
} from './montajeCifras'

vi.mock('@/api/cliente', async (importarOriginal) => ({
  ...(await importarOriginal<typeof import('@/api/cliente')>()),
  obtenerSectores: vi.fn(),
  obtenerArbolesDeSector: vi.fn(),
  obtenerConteos: vi.fn(),
}))

// Datos inventados para la prueba. La especie i tiene 30-i árboles (la 1 es la más numerosa) e i metros
// (la 12 es la más alta); solo la 3, la 5 y la 7 tienen CO₂. «No identificado» tiene 99 árboles.
const NUMEROS = Array.from({ length: 12 }, (_, i) => i + 1)
const nombre = (i: number) => `Especie ${String(i).padStart(2, '0')}`
const CO2: Record<number, number> = { 3: 100, 5: 300, 7: 200 }
const FILAS = [
  ...NUMEROS.map((i) => filaDeConteo(1, nombre(i), null, { vivosPublicados: 30 - i })),
  filaDeConteo(1, 'No identificado', 'Por verificar', { vivosPublicados: 99 }),
]

function conArboles(co2: Record<number, number>, conAltura = true) {
  const arboles: ArbolFeature[] = NUMEROS.map((i) =>
    arbolDePrueba(`S01-A${100 + i}`, {
      nombre_comun: nombre(i),
      altura_total_m: conAltura ? i : null,
      co2_almacenado_kg: co2[i] ?? null,
    }),
  )
  obtenerArbolesFalso.mockImplementation(async (sector) => ({
    type: 'FeatureCollection',
    features: sector === 1 ? arboles : [],
  }))
}

const { ejemplares, altura, co2 } = T.especie
// Las etiquetas del ranking, sin la fila que va aparte
const etiquetas = (titulo: string) =>
  [
    ...bloque(titulo).querySelectorAll(
      '.cifras-grafico__fila:not(.cifras-grafico__fila--aparte) .cifras-grafico__etiqueta',
    ),
  ].map((n) => n.textContent)
const filasDeTabla = (titulo: string) =>
  within(within(bloque(titulo)).getByRole('table'))
    .getAllByRole('row')
    .slice(1)

describe('VistaCifras: Top 10 por especie', () => {
  prepararApi()
  beforeEach(() => {
    obtenerConteosFalso.mockResolvedValue({ filas: FILAS })
    conArboles(CO2)
  })

  it('los títulos dicen «Top 10 por …»', () => {
    expect(ESPECIES_EN_EL_TOP).toBe(10)
    expect([ejemplares.titulo, altura.titulo, co2.titulo]).toEqual([
      'Top 10 por número de árboles',
      'Top 10 por altura promedio',
      'Top 10 por CO₂ almacenado (total)',
    ])
  })

  it('árboles: «No identificado» tiene el máximo y aun así no entra ni quita un cupo', async () => {
    ver()
    await esperarCifras()
    expect(etiquetas(ejemplares.titulo)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(nombre))
  })

  it('va aparte y atenuado bajo el Top, y la escala lo incluye', async () => {
    ver()
    await esperarCifras()
    const region = bloque(ejemplares.titulo)
    const filas = region.querySelectorAll('.cifras-grafico__fila')
    expect(filas).toHaveLength(11)
    const aparte = filas[10]
    expect(aparte).toHaveClass('cifras-grafico__fila--aparte')
    expect(aparte).toHaveTextContent(T.especie.fueraDelRanking)
    expect(aparte).toHaveTextContent('99 árboles')
    const ancho = (fila: Element) =>
      fila.querySelector<HTMLElement>('.cifras-grafico__relleno')?.style.inlineSize
    expect(ancho(aparte)).toBe('100%')
    expect(ancho(filas[0])).not.toBe('100%')
    const alternativa = within(region).getByRole('img').getAttribute('aria-label')
    expect(alternativa).toContain(T.especie.fueraDelRanking)
    // El más alto del ranking es la especie 1, no el que va aparte
    expect(alternativa).toContain(`${nombre(1)}:`)
  })

  it('sin dato en un gráfico, no hay fila aparte en ese gráfico', async () => {
    ver()
    await esperarCifras()
    for (const titulo of [altura.titulo, co2.titulo]) {
      expect(bloque(titulo).querySelector('.cifras-grafico__fila--aparte')).toBeNull()
    }
  })

  it('en las tablas va siempre al final, aunque tenga el mayor valor', async () => {
    ver()
    await esperarCifras()
    for (const titulo of [ejemplares.titulo, altura.titulo]) {
      const filas = filasDeTabla(titulo)
      expect(filas[filas.length - 1]).toHaveTextContent('No identificado')
    }
  })

  it('si no existe, no hay fila aparte', async () => {
    obtenerConteosFalso.mockResolvedValue({ filas: FILAS.slice(0, -1) })
    ver()
    await esperarCifras()
    expect(document.querySelector('.cifras-grafico__fila--aparte')).toBeNull()
    expect(etiquetas(ejemplares.titulo)).toHaveLength(10)
  })

  it('altura: las 10 más altas; sin medidas no entra', async () => {
    ver()
    await esperarCifras()
    expect(etiquetas(altura.titulo)).toEqual([12, 11, 10, 9, 8, 7, 6, 5, 4, 3].map(nombre))
  })

  it('CO₂: solo las que tienen dato, de mayor a menor, con su nota', async () => {
    ver()
    await esperarCifras()
    expect(etiquetas(co2.titulo)).toEqual([5, 7, 3].map(nombre))
    expect(bloque(co2.titulo)).toHaveTextContent(co2.soloConDato)
    expect(bloque(co2.titulo)).not.toHaveTextContent(new RegExp(`${nombre(1)}.*${T.sinDato}`))
  })

  it('las tablas traen todas las especies, y la de CO₂ solo las que tienen dato', async () => {
    ver()
    await esperarCifras()
    expect(filasDeTabla(ejemplares.titulo)).toHaveLength(13)
    expect(filasDeTabla(altura.titulo)).toHaveLength(13)
    expect(filasDeTabla(co2.titulo)).toHaveLength(3)
  })

  it('no hay botones para expandir ni colapsar', async () => {
    ver()
    await esperarCifras()
    for (const titulo of [ejemplares.titulo, altura.titulo, co2.titulo]) {
      expect(within(bloque(titulo)).queryByRole('button')).toBeNull()
    }
  })

  it('sin ninguna especie con CO₂, el gráfico lo dice y no queda en blanco', async () => {
    conArboles({})
    ver()
    await esperarCifras()
    const region = bloque(co2.titulo)
    expect(region.querySelector('.cifras-grafico')).toBeNull()
    expect(region).toHaveTextContent(T.sinDato)
    expect(region).toHaveTextContent(co2.soloConDato)
  })

  it('sin ninguna altura, no hay barras pero la tabla sigue completa', async () => {
    conArboles(CO2, false)
    ver()
    await esperarCifras()
    const region = bloque(altura.titulo)
    expect(region.querySelector('.cifras-grafico')).toBeNull()
    expect(region).toHaveTextContent(T.sinDato)
    expect(filasDeTabla(altura.titulo)).toHaveLength(13)
  })
})

describe('VistaCifras: con menos de 10 especies', () => {
  prepararApi()

  it('se ven todas las identificadas, ordenadas por su valor', async () => {
    ver()
    await esperarCifras()
    // 6 «No identificado» (fuera del ranking), 5 molles, 4 huarangos y 2 palmas
    expect(etiquetas(ejemplares.titulo).map((texto) => texto?.split(' (')[0])).toEqual([
      'Molle',
      'Huarango',
      'Palma real',
    ])
    expect(etiquetas(co2.titulo)).toHaveLength(2)
  })
})
