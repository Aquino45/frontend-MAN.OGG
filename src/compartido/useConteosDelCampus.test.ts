import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ErrorApi, obtenerConteos } from '@/api/cliente'
import { invalidarCacheCampus } from './cacheCampus'
import { filasDePrueba } from './conteosDePrueba'
import { useConteosDelCampus } from './useConteosDelCampus'

vi.mock('@/api/cliente', async (importarOriginal) => ({
  ...(await importarOriginal<typeof import('@/api/cliente')>()),
  obtenerConteos: vi.fn(),
}))

const obtenerConteosFalso = vi.mocked(obtenerConteos)

describe('useConteosDelCampus', () => {
  beforeEach(() => invalidarCacheCampus())
  afterEach(() => obtenerConteosFalso.mockReset())

  it('carga las filas y no repite la petición entre dos usos', async () => {
    obtenerConteosFalso.mockResolvedValue({ filas: filasDePrueba() })
    const primero = renderHook(() => useConteosDelCampus())
    expect(primero.result.current.estado).toBe('cargando')
    await waitFor(() => expect(primero.result.current.estado).toBe('listo'))
    const estado = primero.result.current
    expect(estado.estado === 'listo' && estado.filas).toHaveLength(4)
    const segundo = renderHook(() => useConteosDelCampus())
    await waitFor(() => expect(segundo.result.current.estado).toBe('listo'))
    expect(obtenerConteosFalso).toHaveBeenCalledTimes(1)
  })

  it('un error no se guarda y reintentar vuelve a pedir', async () => {
    obtenerConteosFalso.mockRejectedValueOnce(new ErrorApi('/conteos', 503))
    const { result } = renderHook(() => useConteosDelCampus())
    await waitFor(() => expect(result.current.estado).toBe('error'))
    obtenerConteosFalso.mockResolvedValue({ filas: [] })
    act(() => result.current.reintentar())
    expect(result.current.estado).toBe('cargando')
    await waitFor(() => expect(result.current.estado).toBe('listo'))
    expect(obtenerConteosFalso).toHaveBeenCalledTimes(2)
  })
})
