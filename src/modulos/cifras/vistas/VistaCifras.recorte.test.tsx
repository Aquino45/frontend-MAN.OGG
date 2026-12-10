import { fireEvent, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { filaDeConteo } from '@/compartido/conteosDePrueba'
import { ESPECIES_VISIBLES_CIFRAS, TEXTOS_BLOQUES_CIFRAS as T } from '@/config/tablero'
import { bloque, esperarCifras, obtenerConteosFalso, prepararApi, ver } from './montajeCifras'

vi.mock('@/api/cliente', async (importarOriginal) => ({
  ...(await importarOriginal<typeof import('@/api/cliente')>()),
  obtenerSectores: vi.fn(),
  obtenerArbolesDeSector: vi.fn(),
  obtenerConteos: vi.fn(),
}))

// 12 especies inventadas para la prueba, de más a menos árboles, y «No identificado» con la mayor cuenta
const FILAS = [
  ...Array.from({ length: 12 }, (_, i) =>
    filaDeConteo(1, `Especie ${i + 1}`, `Genus ${i + 1}`, { vivosPublicados: 30 - i }),
  ),
  filaDeConteo(1, 'No identificado', 'Por verificar', { vivosPublicados: 99 }),
]
const TITULOS = [T.especie.ejemplares.titulo, T.especie.altura.titulo, T.especie.co2.titulo]
const VER_TODAS = T.recorte.verTodas.replace('{n}', '13')
const VER_MENOS = T.recorte.verMenos.replace('{n}', '10')

const filasDelGrafico = (titulo: string) => [
  ...bloque(titulo).querySelectorAll('.cifras-grafico__fila'),
]
const boton = (titulo: string, nombre: string) =>
  within(bloque(titulo)).getByRole('button', { name: nombre })

describe('VistaCifras: recorte de los gráficos por especie', () => {
  prepararApi()
  beforeEach(() => {
    obtenerConteosFalso.mockResolvedValue({ filas: FILAS })
  })
  afterEach(() => vi.restoreAllMocks())

  it('muestra 10', () => {
    expect(ESPECIES_VISIBLES_CIFRAS).toBe(10)
  })

  it.each(TITULOS)('«%s» muestra las 10 primeras, sin «No identificado»', async (titulo) => {
    ver()
    await esperarCifras()
    const filas = filasDelGrafico(titulo)
    expect(filas).toHaveLength(10)
    expect(filas[0]).toHaveTextContent('Especie 1 ')
    expect(filas[9]).toHaveTextContent('Especie 10')
    const ver13 = boton(titulo, VER_TODAS)
    expect(ver13).toHaveAttribute('aria-expanded', 'false')
    expect(ver13).toHaveAttribute('type', 'button')
    // El botón controla el dibujo y va fuera de la imagen
    const dibujo = within(bloque(titulo)).getByRole('img')
    expect(ver13.getAttribute('aria-controls')).toBe(dibujo.id)
    expect(dibujo).not.toContainElement(ver13)
  })

  it('expande y colapsa solo su gráfico, con el mismo botón (conserva el foco)', async () => {
    ver()
    await esperarCifras()
    const titulo = T.especie.ejemplares.titulo
    const control = boton(titulo, VER_TODAS)
    control.focus()
    fireEvent.click(control)
    expect(filasDelGrafico(titulo)).toHaveLength(13)
    expect(filasDelGrafico(titulo)[12]).toHaveTextContent('No identificado')
    expect(boton(titulo, VER_MENOS)).toBe(control)
    expect(control).toHaveAttribute('aria-expanded', 'true')
    expect(control).toHaveFocus()
    expect(filasDelGrafico(T.especie.altura.titulo)).toHaveLength(10)
    fireEvent.click(control)
    expect(filasDelGrafico(titulo)).toHaveLength(10)
    expect(control).toHaveAttribute('aria-expanded', 'false')
  })

  it('la tabla trae todas las filas aunque el gráfico esté recortado', async () => {
    ver()
    await esperarCifras()
    for (const titulo of TITULOS) {
      const tabla = within(bloque(titulo)).getByRole('table')
      expect(within(tabla).getAllByRole('row')).toHaveLength(14)
    }
  })

  it('el texto alternativo dice cuántas se ven', async () => {
    ver()
    await esperarCifras()
    const dibujo = within(bloque(T.especie.ejemplares.titulo)).getByRole('img')
    const recorte = T.recorte.alternativa.replace('{visibles}', '10').replace('{n}', '13')
    expect(dibujo.getAttribute('aria-label')).toContain(recorte)
  })

  it('la escala de las barras no cambia al expandir', async () => {
    ver()
    await esperarCifras()
    const titulo = T.especie.ejemplares.titulo
    const ancho = () =>
      filasDelGrafico(titulo)[0].querySelector<HTMLElement>('.cifras-grafico__relleno')?.style
        .inlineSize
    const antes = ancho()
    // «No identificado» (99) está oculta y aun así marca el tope
    expect(antes).not.toBe('100%')
    fireEvent.click(boton(titulo, VER_TODAS))
    expect(ancho()).toBe(antes)
  })

  it('al expandir no mueve la página; al colapsar el botón se queda en su sitio', async () => {
    const desplazar = vi.fn()
    vi.stubGlobal('scrollBy', desplazar)
    ver()
    await esperarCifras()
    const control = boton(T.especie.ejemplares.titulo, VER_TODAS)
    // Dónde está el botón en la pantalla: más abajo con la lista larga
    vi.spyOn(control, 'getBoundingClientRect').mockImplementation(
      () =>
        ({
          top: control.getAttribute('aria-expanded') === 'true' ? 600 : 100,
        }) as DOMRect,
    )
    fireEvent.click(control)
    expect(desplazar).not.toHaveBeenCalled()
    // La persona bajó hasta el botón y colapsa: está a 600 y sin corregir quedaría a 100
    fireEvent.click(control)
    expect(desplazar).toHaveBeenCalledWith({ top: -500, behavior: 'instant' })
    vi.unstubAllGlobals()
  })
})

describe('VistaCifras: con 10 especies o menos', () => {
  prepararApi()

  it('no hay botón y «No identificado» se ve al final', async () => {
    ver()
    await esperarCifras()
    for (const titulo of TITULOS) {
      expect(within(bloque(titulo)).queryByRole('button')).toBeNull()
    }
    const filas = filasDelGrafico(T.especie.ejemplares.titulo)
    expect(filas[filas.length - 1]).toHaveTextContent('No identificado')
  })
})
