import { fireEvent, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ErrorApi } from '@/api/cliente'
import { TEXTOS_CIFRAS, TEXTOS_CONTEOS, TEXTOS_ESTADOS } from '@/config/constantes'
import { TEXTOS_BLOQUES_CIFRAS as T } from '@/config/tablero'
import { sectoresMock } from '@/mocks'
import {
  bloque,
  esperarCifras,
  FILAS_DE_CONTEOS,
  obtenerConteosFalso,
  obtenerSectoresFalso,
} from './montajeCifras'
import { prepararApi, ver } from './montajeCifras'

vi.mock('@/api/cliente', async (importarOriginal) => ({
  ...(await importarOriginal<typeof import('@/api/cliente')>()),
  obtenerSectores: vi.fn(),
  obtenerArbolesDeSector: vi.fn(),
  obtenerConteos: vi.fn(),
}))

describe('VistaCifras: estados', () => {
  prepararApi()

  it('mientras carga muestra un esqueleto sin números, y el título siempre', () => {
    obtenerSectoresFalso.mockReturnValue(new Promise(() => {}))
    ver()
    expect(
      screen.getByRole('heading', { level: 1, name: TEXTOS_CIFRAS.titulo }),
    ).toBeInTheDocument()
    const estado = screen.getByRole('status')
    expect(estado).toHaveAttribute('aria-busy', 'true')
    expect(estado.textContent).not.toMatch(/\d/)
  })

  it('si falla la API muestra el error y Reintentar vuelve a pedir', async () => {
    obtenerSectoresFalso.mockRejectedValueOnce(new ErrorApi('/sectores', 503))
    ver()
    fireEvent.click(await screen.findByRole('button', { name: TEXTOS_ESTADOS.reintentar }))
    expect(await esperarCifras()).toBeInTheDocument()
  })

  it('sin filas en /conteos dice que aún no hay registrados', async () => {
    obtenerConteosFalso.mockResolvedValue({ filas: [] })
    ver()
    expect(await screen.findByText(TEXTOS_CIFRAS.sinArboles)).toBeInTheDocument()
  })

  it('si /conteos falla muestra el error de la página y Reintentar vuelve a pedir solo los conteos', async () => {
    obtenerConteosFalso.mockRejectedValueOnce(new ErrorApi('/conteos', 503))
    ver()
    expect(await screen.findByRole('alert')).toHaveTextContent(TEXTOS_CIFRAS.error)
    const sectoresPedidos = obtenerSectoresFalso.mock.calls.length
    fireEvent.click(screen.getByRole('button', { name: TEXTOS_ESTADOS.reintentar }))
    expect(await esperarCifras()).toBeInTheDocument()
    expect(obtenerConteosFalso).toHaveBeenCalledTimes(2)
    expect(obtenerSectoresFalso).toHaveBeenCalledTimes(sectoresPedidos)
  })
})

describe('VistaCifras: contenido general y por especie', () => {
  prepararApi()

  it('el resumen trae el total de árboles, de especies y de sectores calculados de la API', async () => {
    ver()
    const resumen = await esperarCifras()
    const valor = (nombre: string) => within(resumen).getByRole('group', { name: nombre })
    expect(valor(T.resumen.arboles)).toHaveTextContent('17')
    expect(valor(T.resumen.especies)).toHaveTextContent('3')
    expect(valor(T.resumen.sectores)).toHaveTextContent(String(sectoresMock.features.length))
  })

  it('junto al total: «N árboles (N muertos)» y «N en revisión» de /conteos', async () => {
    ver()
    const resumen = await esperarCifras()
    const lineas = within(resumen).getByRole('list', { name: TEXTOS_CONTEOS.grupo })
    expect(
      within(lineas)
        .getAllByRole('listitem')
        .map((linea) => linea.textContent),
    ).toEqual(['17 árboles (10 muertos)', '1 en revisión'])
  })

  it('sin árboles en revisión esa línea no sale', async () => {
    obtenerConteosFalso.mockResolvedValue({
      filas: FILAS_DE_CONTEOS.map((fila) => ({ ...fila, en_revision: 0 })),
    })
    ver()
    const resumen = await esperarCifras()
    expect(resumen).not.toHaveTextContent(/en revisión/)
    expect(resumen).toHaveTextContent('17 árboles (10 muertos)')
    expect(resumen).not.toHaveTextContent(/sin ubicar/i)
  })

  it('árboles y especies por sector, con una fila por sector de la API', async () => {
    ver()
    await esperarCifras()
    const arboles = within(bloque(T.sector.arboles.titulo)).getByRole('table')
    expect(within(arboles).getAllByRole('row')).toHaveLength(sectoresMock.features.length + 1)
    const fila1 = within(arboles).getByRole('row', { name: /^Sector 1 6 árboles \(2 muertos\)/ })
    expect(fila1).toHaveTextContent('6 árboles (2 muertos)')
    expect(
      within(arboles).getByRole('row', { name: /^Sector 2 11 árboles \(8 muertos\)/ }),
    ).toBeInTheDocument()
    expect(arboles).not.toHaveTextContent(/ubicar/i)
    const especies = within(bloque(T.sector.especies.titulo)).getByRole('table')
    expect(within(especies).getAllByRole('row').length).toBeGreaterThan(1)
  })

  it('ejemplares por especie: todas las especies, con la cuenta y los árboles sin nombre aparte', async () => {
    ver()
    await esperarCifras()
    const region = bloque(T.especie.ejemplares.titulo)
    const tabla = within(region).getByRole('table')
    expect(
      within(tabla).getByRole('rowheader', { name: 'Molle (Schinus molle)' }),
    ).toBeInTheDocument()
    expect(within(tabla).getAllByRole('row')).toHaveLength(5)
    expect(region).toHaveTextContent(T.especie.ejemplares.sinEspecieUno)
  })

  it('por especie: «N árboles (N muertos)» y en revisión en la tabla, sin «sin ubicar»', async () => {
    ver()
    await esperarCifras()
    const tabla = within(bloque(T.especie.ejemplares.titulo)).getByRole('table')
    for (const columna of [T.especie.ejemplares.valor, T.especie.ejemplares.enRevision]) {
      expect(within(tabla).getByRole('columnheader', { name: columna })).toBeInTheDocument()
    }
    const molle = within(tabla).getByRole('row', { name: /Molle/ })
    const celdas = within(molle)
      .getAllByRole('cell')
      .map((celda) => celda.textContent)
    expect(celdas).toEqual(['5 árboles (2 muertos)', '1'])
    expect(tabla).not.toHaveTextContent(/sin ubicar/i)
    const noIdentificado = within(tabla).getByRole('row', { name: /No identificado/ })
    expect(noIdentificado).toHaveTextContent('6 árboles (5 muertos)')
    expect(within(tabla).queryByRole('columnheader', { name: /muertos/i })).toBeNull()
  })

  it('altura por especie: promedio con mínimo y máximo', async () => {
    ver()
    await esperarCifras()
    const tabla = within(bloque(T.especie.altura.titulo)).getByRole('table')
    const molle = within(tabla).getByRole('row', { name: /Molle/ })
    expect(molle).toHaveTextContent('10.5 m')
    expect(molle).toHaveTextContent('9.0 m')
    expect(molle).toHaveTextContent('12.0 m')
    // Una especie sin medidas dice «Sin dato»
    expect(within(tabla).getByRole('row', { name: /Huarango/ })).toHaveTextContent(T.sinDato)
  })

  it('CO₂ por especie: la suma de la API, sin «Simulado» y con los árboles sin dato aparte', async () => {
    ver()
    await esperarCifras()
    const region = bloque(T.especie.co2.titulo)
    const tabla = within(region).getByRole('table')
    const molle = within(tabla).getByRole('row', { name: /Molle/ })
    expect(molle).toHaveTextContent('30.8 t CO₂e')
    const palma = within(tabla).getByRole('row', { name: /Roystonea/ })
    expect(palma).toHaveTextContent('200 kg CO₂e')
    expect(region).not.toHaveTextContent(/simulad/i)
    expect(region.querySelector('.cifras-aviso')).toBeNull()
    expect(within(tabla).queryByRole('columnheader', { name: /simulad/i })).toBeNull()
  })

  it('avisa cuántos árboles sin dato de CO₂ no se suman', async () => {
    ver()
    await esperarCifras()
    const region = bloque(T.especie.co2.titulo)
    // Una palma, el huarango y el árbol sin nombre no tienen CO₂ (el sin nombre no entra a una especie)
    expect(region).toHaveTextContent(T.especie.co2.sinDatoNota.replace('{n}', '2'))
  })

  it('aunque la API marque co2_simulado, en toda la página no aparece «simulado»', async () => {
    ver()
    await esperarCifras()
    expect(document.body).not.toHaveTextContent(/simulad/i)
  })

  it('no muestra nada específico por árbol ni lo que se quitó', async () => {
    ver()
    await esperarCifras()
    const texto = document.body.textContent ?? ''
    expect(texto).not.toMatch(/DAP|nativ|exótic|captura|S0\d-A\d+/i)
    expect(screen.queryByRole('link', { name: /S0\d-A\d+/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('radio')).not.toBeInTheDocument()
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    expect(document.querySelectorAll('svg circle, svg rect')).toHaveLength(0)
  })

  it('las URLs viejas con filtros se ignoran sin error y dan las mismas cifras', async () => {
    ver('/cifras?sector=1&especie=schinus%20molle&metrica=co2')
    const resumen = await esperarCifras()
    expect(within(resumen).getByRole('group', { name: T.resumen.arboles })).toHaveTextContent('17')
  })
})

describe('VistaCifras: las sumas coinciden con el número grande', () => {
  it('las filas por sector y por especie suman el total del resumen (vivos + muertos)', async () => {
    ver()
    const resumen = await esperarCifras()
    const grupo = within(resumen).getByRole('group', { name: T.resumen.arboles })
    const total = Number(grupo.querySelector('.cifras-resumen__valor')?.textContent)
    const sumar = (tabla: HTMLElement) =>
      within(tabla)
        .getAllByRole('row')
        .slice(1)
        .reduce((suma, fila) => {
          const celda = within(fila).getAllByRole('cell')[0].textContent ?? ''
          return suma + Number(/^\d+/.exec(celda)?.[0] ?? 0)
        }, 0)
    expect(total).toBe(17)
    expect(sumar(within(bloque(T.sector.arboles.titulo)).getByRole('table'))).toBe(total)
    expect(sumar(within(bloque(T.especie.ejemplares.titulo)).getByRole('table'))).toBe(total)
  })
})
