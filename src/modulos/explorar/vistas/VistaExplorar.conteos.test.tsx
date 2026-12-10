import { fireEvent, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ErrorApi } from '@/api/cliente'
import { filaDeConteo } from '@/compartido/conteosDePrueba'
import { TEXTOS_ESTADOS, TEXTOS_EXPLORAR } from '@/config/constantes'
import {
  esperarLista,
  FILAS_DE_CONTEOS,
  filas,
  nombresVisibles,
  obtenerArbolesFalso,
  obtenerConteosFalso,
  prepararApi,
  reiniciarApi,
  ver,
} from './montajeExplorar'

vi.mock('@/api/cliente', async (importarOriginal) => ({
  ...(await importarOriginal<typeof import('@/api/cliente')>()),
  obtenerSectores: vi.fn(),
  obtenerArbolesDeSector: vi.fn(),
  obtenerConteos: vi.fn(),
}))

describe('VistaExplorar: conteos del endpoint', () => {
  beforeEach(prepararApi)
  afterEach(reiniciarApi)

  it('los ejemplares son los vivos de /conteos (publicados más sin ubicar), no los árboles de la lista', async () => {
    ver()
    await esperarLista()
    const huarango = filas()[2]
    expect(huarango).toHaveTextContent('2 ejemplares')
    expect(obtenerArbolesFalso).not.toHaveBeenCalled()
  })

  it('«N muertos» va aparte y solo en las tarjetas que tienen', async () => {
    ver()
    await esperarLista()
    expect(filas()[1]).toHaveTextContent('1 ejemplar')
    expect(filas()[1]).toHaveTextContent('4 muertos')
    expect(filas()[0]).not.toHaveTextContent(/muert/)
  })

  it('«No identificado» sale al final de su sector, con sus muertos, aunque tenga más', async () => {
    obtenerConteosFalso.mockResolvedValue({
      filas: [
        ...FILAS_DE_CONTEOS,
        filaDeConteo(1, 'No identificado', 'Por verificar', { vivosPublicados: 9, muertos: 134 }),
      ],
    })
    ver()
    await esperarLista()
    expect(nombresVisibles()).toEqual([
      'Palma real',
      'Molle',
      'No identificado',
      'Huarango',
      'Álamo',
    ])
    expect(filas()[2]).toHaveTextContent('9 ejemplares')
    expect(filas()[2]).toHaveTextContent('134 muertos')
  })

  it('una especie con solo muertos tiene su tarjeta (no es un botón ni un enlace)', async () => {
    obtenerConteosFalso.mockResolvedValue({
      filas: [filaDeConteo(2, 'No identificado', 'Por verificar', { muertos: 134 })],
    })
    ver()
    await esperarLista()
    expect(nombresVisibles()).toEqual(['No identificado'])
    expect(filas()[0]).toHaveTextContent('0 ejemplares')
    expect(filas()[0]).toHaveTextContent('134 muertos')
    expect(within(filas()[0]).queryByRole('button')).toBeNull()
    expect(within(filas()[0]).queryByRole('link')).toBeNull()
  })

  it('si /conteos falla: el error de la página con «Reintentar», que vuelve a pedir solo los conteos', async () => {
    obtenerConteosFalso.mockRejectedValueOnce(new ErrorApi('/conteos', 503))
    ver()
    expect(await screen.findByRole('alert')).toHaveTextContent(TEXTOS_EXPLORAR.error)
    fireEvent.click(screen.getByRole('button', { name: TEXTOS_ESTADOS.reintentar }))
    await esperarLista()
    expect(filas()).toHaveLength(4)
    expect(obtenerConteosFalso).toHaveBeenCalledTimes(2)
  })

  it('cargando los conteos muestra el esqueleto y ningún número', () => {
    obtenerConteosFalso.mockReturnValue(new Promise(() => {}))
    const { container } = ver()
    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true')
    expect(container.textContent).not.toMatch(/\d/)
  })
})
