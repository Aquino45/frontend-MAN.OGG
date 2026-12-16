import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TEXTOS_CIFRAS } from '@/config/constantes'
import { DURACION_CONTEO_CIFRAS_MS, TEXTOS_BLOQUES_CIFRAS as T } from '@/config/tablero'
import { bloque, esperarCifras, obtenerSectoresFalso, prepararApi, ver } from './montajeCifras'

vi.mock('@/api/cliente', async (importarOriginal) => ({
  ...(await importarOriginal<typeof import('@/api/cliente')>()),
  obtenerSectores: vi.fn(),
  obtenerArbolesDeSector: vi.fn(),
  obtenerConteos: vi.fn(),
}))

describe('VistaCifras: el diseño', () => {
  prepararApi()

  it('el conteo de las tarjetas dura 800 ms', () => {
    expect(DURACION_CONTEO_CIFRAS_MS).toBe(800)
  })

  it('tres tarjetas con ícono decorativo y el número final disponible para lectores', async () => {
    ver()
    const resumen = await esperarCifras()
    for (const nombre of [T.resumen.arboles, T.resumen.especies, T.resumen.sectores]) {
      const tarjeta = within(resumen).getByRole('group', { name: nombre })
      expect(tarjeta.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
      expect(tarjeta.querySelector('.cifras-resumen__valor .solo-lectores')?.textContent).toMatch(
        /^\d+$/,
      )
    }
  })

  it('cada gráfico tiene texto alternativo y su desplegable «Ver datos en tabla»', async () => {
    ver()
    await esperarCifras()
    const titulos = [
      T.proporcion.titulo,
      T.alturas.titulo,
      T.sector.arboles.titulo,
      T.sector.especies.titulo,
      T.especie.ejemplares.titulo,
      T.especie.altura.titulo,
      T.especie.co2.titulo,
    ]
    for (const titulo of titulos) {
      const region = bloque(titulo)
      expect(within(region).getByRole('img').getAttribute('aria-label')).toBeTruthy()
      expect(region.querySelector('summary')).toHaveTextContent(T.verTabla)
    }
  })

  it('estado: vivos, muertos y en revisión con cantidades y porcentajes de /conteos', async () => {
    ver()
    await esperarCifras()
    const region = bloque(T.proporcion.titulo)
    expect(region).toHaveTextContent(`${T.proporcion.vivos}: 7 (39 %)`)
    expect(region).toHaveTextContent(`${T.proporcion.muertos}: 10 (56 %)`)
    expect(region).toHaveTextContent(`${T.proporcion.enRevision}: 1 (5 %)`)
    // Avisa que los en revisión no entran en el total del resumen
    expect(region).toHaveTextContent(T.proporcion.notaRevisionUno)
  })

  it('distribución de alturas: cuenta los árboles de la API por tramo y avisa los sin medida', async () => {
    ver()
    await esperarCifras()
    const region = bloque(T.alturas.titulo)
    const filas = within(within(region).getByRole('table'))
      .getAllByRole('row')
      .slice(1)
      .map((fila) => fila.textContent)
    expect(filas).toEqual([
      'Menos de 3 m0',
      '3 a menos de 6 m1',
      '6 a menos de 9 m0',
      '9 a menos de 12 m1',
      '12 a menos de 15 m1',
      '15 m o más0',
    ])
    expect(region).toHaveTextContent(T.alturas.sinMedida.replace('{n}', '3'))
  })

  it('por sector hay leyenda de vivos y muertos, y la tabla trae los vivos', async () => {
    ver()
    await esperarCifras()
    const region = bloque(T.sector.arboles.titulo)
    const leyenda = within(region).getByRole('list', { name: T.leyenda })
    expect(leyenda).toHaveTextContent(T.proporcion.vivos)
    expect(leyenda).toHaveTextContent(T.proporcion.muertos)
    expect(
      within(region).getByRole('columnheader', { name: T.sector.arboles.vivos }),
    ).toBeInTheDocument()
  })

  it('el CO₂ se rotula como total', async () => {
    ver()
    await esperarCifras()
    expect(bloque('Top 10 por CO₂ almacenado (total)')).toBeInTheDocument()
  })

  it('cada especie del gráfico lleva su sprite', async () => {
    ver()
    await esperarCifras()
    const filas = bloque(T.especie.ejemplares.titulo).querySelectorAll('.cifras-grafico__fila')
    expect(filas[0].querySelector('.sprite-arbol')).not.toBeNull()
  })

  it('el esqueleto de carga tiene la forma de la página', () => {
    obtenerSectoresFalso.mockReturnValue(new Promise(() => {}))
    ver()
    const estado = screen.getByRole('status')
    expect(estado).toHaveTextContent(TEXTOS_CIFRAS.cargando)
    expect(estado.querySelectorAll('.cifras-esqueleto__tarjeta')).toHaveLength(3)
    expect(estado.querySelectorAll('.cifras-esqueleto__grafico').length).toBeGreaterThan(0)
  })
})
