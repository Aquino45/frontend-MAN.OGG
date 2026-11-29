import { fireEvent, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TEXTOS_CIFRAS } from '@/config/constantes'
import { TEXTOS_TABLERO } from '@/config/tablero'
import { arbolDePrueba } from '../lib/fabricasDePrueba'
import {
  busqueda,
  esperarTablero,
  kpi,
  obtenerArbolesFalso,
  obtenerSectoresFalso,
  prepararApi,
  tarjeta,
  ver,
} from './montajeCifras'

vi.mock('@/api/cliente', async (importarOriginal) => ({
  ...(await importarOriginal<typeof import('@/api/cliente')>()),
  obtenerSectores: vi.fn(),
  obtenerArbolesDeSector: vi.fn(),
}))

const seccion = (titulo: string) => screen.getByRole('region', { name: titulo })
const tituloDe = (grafico: string) => within(tarjeta(grafico)).getByRole('heading', { level: 3 })
const boton = (grupo: string, nombre: string) =>
  within(screen.getByRole('group', { name: grupo })).getByRole('button', { name: nombre })
const lecturaDe = (grafico: string) => tarjeta(grafico).querySelector('.tablero-lectura')

describe('VistaCifras: la historia en orden', () => {
  prepararApi()

  it('las secciones van en el orden de la historia, con títulos en lenguaje simple', async () => {
    ver()
    await esperarTablero()
    const titulos = screen.getAllByRole('heading', { level: 2 }).map((titulo) => titulo.textContent)
    expect(titulos).toEqual(Object.values(TEXTOS_TABLERO.secciones))
  })

  it('arriba hay cuatro indicadores con su contexto y sin mini gráficos', async () => {
    ver('/cifras?datos=campo')
    await esperarTablero()
    const vistazo = seccion(TEXTOS_TABLERO.secciones.vistazo)
    expect(within(vistazo).getAllByRole('group')).toHaveLength(4)
    expect(kpi(TEXTOS_TABLERO.kpis.arboles)).toHaveTextContent(
      'Con datos de campo: 1 de 5 sectores',
    )
    expect(kpi(TEXTOS_TABLERO.kpis.especies)).toHaveTextContent(
      'La más común entre los de campo: Palma real (2)',
    )
    // Campo: DAP de 392 y 75 cm; captura de 40 y 10 kg al año
    expect(kpi(TEXTOS_TABLERO.kpis.mayorDap)).toHaveTextContent(
      'DAP medio de los de campo: 233.5 cm',
    )
    expect(kpi(TEXTOS_TABLERO.kpis.co2)).toHaveTextContent('Captura anual: 50.0 kg/año campo')
    expect(document.querySelector('.mini-grafico')).toBeNull()
  })

  it('el título de cada gráfico dice el hallazgo, y su nombre sigue nombrando la región', async () => {
    ver()
    await esperarTablero()
    expect(tituloDe(TEXTOS_TABLERO.especies.titulo)).toHaveTextContent(
      'Palma real es la especie más común entre los árboles de campo: 2 de 3',
    )
    expect(tituloDe(TEXTOS_TABLERO.nativas.titulo)).toHaveTextContent(
      '2 de 3 árboles de campo son nativos (67 %)',
    )
    // El árbol de mayor DAP de todos es de ejemplo (422 cm): el título habla solo de los de campo
    expect(tituloDe(TEXTOS_TABLERO.dispersion.titulo)).toHaveTextContent(
      'Entre los árboles de campo, el más grueso mide 392 cm de DAP y el más alto, 12.0 m',
    )
    expect(tituloDe(TEXTOS_TABLERO.mapaCalor.titulo)).toHaveTextContent(
      'Sector 1 tiene más árboles de campo: 3',
    )
  })

  it('el hallazgo sigue a los filtros, y sin uno claro el título vuelve al nombre del gráfico', async () => {
    ver()
    await esperarTablero()
    // En el estado hay un empate entre los árboles de campo: no se afirma nada
    expect(tituloDe(TEXTOS_TABLERO.estado.titulo)).toHaveTextContent(TEXTOS_TABLERO.estado.titulo)
    // Con solo los de ejemplo, las dos especies empatan y el título vuelve al nombre del gráfico
    fireEvent.click(boton(TEXTOS_TABLERO.filtros.datos, TEXTOS_TABLERO.filtros.ejemplo))
    expect(tituloDe(TEXTOS_TABLERO.especies.titulo)).toHaveTextContent(
      TEXTOS_TABLERO.especies.titulo,
    )
    expect(tituloDe(TEXTOS_TABLERO.nativas.titulo)).toHaveTextContent(
      '1 de 2 árboles de ejemplo son nativos (50 %)',
    )
  })
})

describe('VistaCifras: resaltado cruzado', () => {
  prepararApi()

  it('elegir un sector lo resalta también en el CO₂, sin quitar a los demás', async () => {
    ver()
    await esperarTablero()
    fireEvent.click(boton(TEXTOS_TABLERO.filtros.sector, 'Sector 2'))
    for (const titulo of [
      TEXTOS_CIFRAS.co2.almacenadoPorSector.titulo,
      TEXTOS_CIFRAS.co2.capturaPorSector.titulo,
    ]) {
      const bloque = screen.getByRole('region', { name: titulo })
      expect(bloque.querySelectorAll('.cifras-grafico__fila')).toHaveLength(5)
      const elegidas = bloque.querySelectorAll('.cifras-grafico__fila[data-elegida="si"]')
      expect(elegidas).toHaveLength(1)
      expect(elegidas[0]).toHaveTextContent('Sector 2')
      expect(bloque.querySelectorAll('.cifras-grafico__fila[data-apagada="si"]')).toHaveLength(4)
    }
  })

  it('elegir una especie en la dona la resalta en el CO₂ por especie', async () => {
    ver()
    await esperarTablero()
    fireEvent.click(
      within(tarjeta(TEXTOS_TABLERO.especies.titulo)).getByRole('button', { name: /Molle/ }),
    )
    expect(busqueda().get('especie')).toBe('Schinus molle')
    const bloque = screen.getByRole('region', {
      name: TEXTOS_CIFRAS.co2.almacenadoPorEspecie.titulo,
    })
    const elegidas = bloque.querySelectorAll('.cifras-grafico__fila[data-elegida="si"]')
    expect(elegidas).toHaveLength(1)
    expect(elegidas[0]).toHaveTextContent('Schinus molle')
  })

  it('sin nada elegido, ninguna fila del CO₂ va resaltada ni apagada', async () => {
    ver()
    await esperarTablero()
    expect(document.querySelector('.cifras-grafico__fila[data-elegida]')).toBeNull()
    expect(document.querySelector('.cifras-grafico__fila[data-apagada]')).toBeNull()
  })
})

describe('VistaCifras: el valor exacto de cada marca', () => {
  prepararApi()

  it('cada barra del histograma se enfoca y muestra su valor a la vista', async () => {
    ver()
    await esperarTablero()
    const histograma = TEXTOS_TABLERO.histograma.titulo
    const valor = 'De 50 a 100 cm de DAP: 1 de campo y 0 de ejemplo'
    const barra = within(tarjeta(histograma)).getByRole('img', { name: valor })
    expect(barra).toHaveAttribute('tabindex', '0')
    expect(lecturaDe(histograma)).toHaveTextContent(TEXTOS_TABLERO.lectura.ayuda)
    fireEvent.focus(barra)
    expect(lecturaDe(histograma)).toHaveTextContent(valor)
    fireEvent.blur(barra)
    expect(lecturaDe(histograma)).toHaveTextContent(TEXTOS_TABLERO.lectura.ayuda)
    fireEvent.pointerEnter(barra)
    expect(lecturaDe(histograma)).toHaveTextContent(valor)
  })

  it('las barras escriben su número, el eje dice qué cuenta y el rango más común va resaltado', async () => {
    obtenerArbolesFalso.mockImplementation(async (sectorId) => ({
      type: 'FeatureCollection',
      features:
        sectorId === 1
          ? [
              arbolDePrueba('X-1', { dap_cm: 60 }),
              arbolDePrueba('X-2', { dap_cm: 80 }),
              arbolDePrueba('X-3', { dap_cm: 300 }),
            ]
          : [],
    }))
    ver()
    await esperarTablero()
    const histograma = tarjeta(TEXTOS_TABLERO.histograma.titulo)
    const destacadas = histograma.querySelectorAll('.tablero-rango[data-destacado="si"]')
    expect(destacadas).toHaveLength(1)
    expect(destacadas[0]).toHaveAttribute('aria-label', expect.stringContaining('De 50 a 100 cm'))
    expect(destacadas[0].querySelector('.tablero-rango__numero')).toHaveTextContent('2')
    expect(histograma.querySelector('svg')).toHaveTextContent(TEXTOS_TABLERO.lectura.ejeArboles)
  })

  it('en el estado, cada tramo dice su sector, su estado y su número (no solo un color)', async () => {
    ver()
    await esperarTablero()
    const estado = TEXTOS_TABLERO.estado.titulo
    const tramo = within(tarjeta(estado)).getByRole('img', { name: 'Sector 2 · Malo: 1 (ejemplo)' })
    fireEvent.focus(tramo)
    expect(lecturaDe(estado)).toHaveTextContent('Sector 2 · Malo: 1 (ejemplo)')
  })

  it('en la dispersión, enfocar un punto muestra sus medidas a la vista', async () => {
    ver()
    await esperarTablero()
    const dispersion = TEXTOS_TABLERO.dispersion.titulo
    const punto = tarjeta(dispersion).querySelector('a.tablero-punto[href*="S01-A001"]')
    if (!punto) throw new Error('falta el punto de S01-A001')
    fireEvent.focus(punto)
    expect(lecturaDe(dispersion)).toHaveTextContent(
      'S01-A001 · Schinus molle · DAP 392 cm · altura 12.0 m',
    )
  })
})

describe('VistaCifras: estados cuidados', () => {
  prepararApi()

  it('mientras carga, el esqueleto tiene la forma del tablero y ningún número', () => {
    obtenerSectoresFalso.mockReturnValue(new Promise(() => {}))
    ver()
    const estado = screen.getByRole('status')
    expect(estado).toHaveAttribute('aria-busy', 'true')
    expect(estado).toHaveTextContent(TEXTOS_TABLERO.carga)
    expect(estado.querySelectorAll('.esqueleto-tablero__indicador')).toHaveLength(4)
    expect(estado.querySelectorAll('.esqueleto-tablero__tarjeta').length).toBeGreaterThanOrEqual(4)
    expect(estado.textContent).not.toMatch(/\d/)
  })

  it('sin resultados explica qué pasó y un clic quita los filtros', async () => {
    ver('/cifras?sector=3')
    expect(await screen.findByText(TEXTOS_TABLERO.filtros.sinResultados)).toBeInTheDocument()
    fireEvent.click(screen.getAllByRole('button', { name: TEXTOS_TABLERO.filtros.limpiar })[0])
    expect(busqueda().has('sector')).toBe(false)
    expect(await esperarTablero()).toBeInTheDocument()
  })
})

describe('VistaCifras: movimiento con intención', () => {
  prepararApi()

  it('al filtrar, las secciones y los tramos no se vuelven a montar: cambian en su sitio', async () => {
    ver()
    await esperarTablero()
    const estado = seccion(TEXTOS_TABLERO.secciones.estado)
    const tramo = estado.querySelector('.tablero-estados__segmento')
    expect(tramo).not.toBeNull()
    fireEvent.click(boton(TEXTOS_TABLERO.filtros.datos, TEXTOS_TABLERO.filtros.campo))
    expect(seccion(TEXTOS_TABLERO.secciones.estado)).toBe(estado)
    expect(estado.querySelector('.tablero-estados__segmento')).toBe(tramo)
  })

  it('cada sección lleva su lugar en la entrada escalonada', async () => {
    ver()
    await esperarTablero()
    const pasos = Object.values(TEXTOS_TABLERO.secciones).map((titulo) =>
      seccion(titulo).style.getPropertyValue('--paso'),
    )
    expect(pasos).toEqual(['0', '1', '2', '3', '4', '5'])
  })
})
