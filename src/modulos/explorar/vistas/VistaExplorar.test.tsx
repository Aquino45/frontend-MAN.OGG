import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ErrorApi } from '@/api/cliente'
import { TEXTOS_CARTILLA, TEXTOS_ESTADOS, TEXTOS_EXPLORAR } from '@/config/constantes'
import {
  contador,
  esperarLista,
  filas,
  nombresVisibles,
  obtenerSectoresFalso,
  prepararApi,
  reiniciarApi,
  ver,
} from './montajeExplorar'

vi.mock('@/api/cliente', async (importarOriginal) => ({
  ...(await importarOriginal<typeof import('@/api/cliente')>()),
  obtenerSectores: vi.fn(),
  obtenerArbolesDeSector: vi.fn(),
}))

describe('VistaExplorar (Especies)', () => {
  beforeEach(prepararApi)
  afterEach(reiniciarApi)

  it('tiene un solo h1 «Especies» y un h2 de resultados', async () => {
    ver()
    await esperarLista()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1, name: 'Especies' })).toBeVisible()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(TEXTOS_EXPLORAR.titulo)
    expect(screen.getAllByRole('heading', { level: 2 }).map((t) => t.textContent)).toEqual([
      TEXTOS_EXPLORAR.resultados,
    ])
  })

  it('cargando muestra el esqueleto compartido y ningún número', () => {
    obtenerSectoresFalso.mockReturnValue(new Promise(() => {}))
    const { container } = ver()
    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true')
    expect(container.querySelector('.estado-carga--lista')).not.toBeNull()
    expect(container.textContent).not.toMatch(/\d/)
  })

  it('con error dice qué falló y Reintentar vuelve a pedir', async () => {
    obtenerSectoresFalso.mockRejectedValueOnce(new ErrorApi('/sectores', 503))
    ver()
    expect(await screen.findByRole('alert')).toHaveTextContent(TEXTOS_EXPLORAR.error)
    fireEvent.click(screen.getByRole('button', { name: TEXTOS_ESTADOS.reintentar }))
    await esperarLista()
    expect(filas()).toHaveLength(5)
  })

  it('una tarjeta por especie, sector y origen, en orden estable, y sin enlaces ni códigos de árbol', async () => {
    const { container } = ver()
    await esperarLista()
    expect(nombresVisibles()).toEqual(['Palma real', 'Molle', 'Álamo', 'Huarango', 'Huarango'])
    expect(screen.queryAllByRole('link')).toHaveLength(0)
    expect(container.textContent).not.toMatch(/S0\d-A\d/)
    expect(container.querySelector('.explorar-especie__codigo')).toBeNull()
  })

  it('el contador dice «N especies» con plural correcto y avisa con aria-live polite', async () => {
    ver()
    await esperarLista()
    expect(contador()).toHaveAttribute('aria-live', 'polite')
    expect(contador()).toHaveTextContent('5 especies')
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'molle' } })
    await waitFor(() => expect(contador()).toHaveTextContent('1 especie'))
    expect(contador().textContent).not.toContain('especies')
  })

  it('cada tarjeta muestra nombre común, científico en cursiva, sector y número de ejemplares', async () => {
    ver()
    await esperarLista()
    const palma = filas()[0]
    expect(within(palma).getByText('Palma real')).toBeVisible()
    expect(within(palma).getByText('Roystonea regia').tagName).toBe('EM')
    expect(palma).toHaveTextContent('Sector 1')
    expect(palma).toHaveTextContent(`2 ${TEXTOS_EXPLORAR.ejemplares}`)
    expect(filas()[1]).toHaveTextContent(`1 ${TEXTOS_EXPLORAR.ejemplar}`)
    expect(filas()[1]).not.toHaveTextContent(`1 ${TEXTOS_EXPLORAR.ejemplares}`)
    expect(palma.querySelector('.sprite-arbol')).not.toBeNull()
  })

  it('«Sin dato» donde falta el nombre científico', async () => {
    ver()
    await esperarLista()
    const alamo = filas()[2]
    expect(alamo.querySelectorAll('.sin-dato')).toHaveLength(1)
  })

  it('«Dato de ejemplo» solo en las de ejemplo, y la misma especie de campo va en su propia tarjeta', async () => {
    ver()
    await esperarLista()
    const conSello = filas().filter((fila) => within(fila).queryByText(TEXTOS_CARTILLA.selloDemo))
    expect(conSello).toHaveLength(1)
    expect(conSello[0]).toHaveTextContent('Huarango')
    expect(within(filas()[3]).queryByText(TEXTOS_CARTILLA.selloDemo)).not.toBeInTheDocument()
  })

  it('ya no tiene estrella, «Destacado», estado general ni «Solo destacados»', async () => {
    const { container } = ver()
    await esperarLista()
    expect(container.querySelector('.explorar-especie__estrella')).toBeNull()
    expect(screen.queryByText(/destacad/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/estado general/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
  })
})
