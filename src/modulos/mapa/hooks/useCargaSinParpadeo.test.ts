import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MAPA_CARGA } from '@/config/constantes'
import { useCargaSinParpadeo } from './useCargaSinParpadeo'

function simularMovimientoReducido(reducido: boolean) {
  vi.stubGlobal('matchMedia', (consulta: string) => ({
    matches: reducido,
    media: consulta,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

const avanzar = (milisegundos: number) => act(() => vi.advanceTimersByTime(milisegundos))

describe('useCargaSinParpadeo', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    simularMovimientoReducido(false)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('sin nada que cargar muestra el contenido de entrada', () => {
    const { result } = renderHook(() => useCargaSinParpadeo(false))
    expect(result.current).toBe('contenido')
  })

  it('carga rápida: si termina antes de la espera, el esqueleto nunca aparece', () => {
    const { result, rerender } = renderHook(({ cargando }) => useCargaSinParpadeo(cargando), {
      initialProps: { cargando: true },
    })
    expect(result.current).toBe('espera')
    avanzar(MAPA_CARGA.esperaMs - 1)
    expect(result.current).toBe('espera')
    rerender({ cargando: false })
    expect(result.current).toBe('contenido')
    avanzar(MAPA_CARGA.esperaMs + MAPA_CARGA.minimoMs)
    expect(result.current).toBe('contenido')
  })

  it('carga lenta: el esqueleto aparece tras la espera, dura al menos el mínimo y se va con un fundido', () => {
    const { result, rerender } = renderHook(({ cargando }) => useCargaSinParpadeo(cargando), {
      initialProps: { cargando: true },
    })
    avanzar(MAPA_CARGA.esperaMs)
    expect(result.current).toBe('esqueleto')

    // Los datos llegan enseguida, pero el esqueleto no parpadea: se queda hasta cumplir su mínimo
    avanzar(50)
    rerender({ cargando: false })
    expect(result.current).toBe('esqueleto')
    avanzar(MAPA_CARGA.minimoMs - 50 - 1)
    expect(result.current).toBe('esqueleto')
    avanzar(1)
    expect(result.current).toBe('saliendo')

    avanzar(MAPA_CARGA.fundidoMs - 1)
    expect(result.current).toBe('saliendo')
    avanzar(1)
    expect(result.current).toBe('contenido')
  })

  it('si la carga dura más que el mínimo, el fundido empieza apenas termina', () => {
    const { result, rerender } = renderHook(({ cargando }) => useCargaSinParpadeo(cargando), {
      initialProps: { cargando: true },
    })
    avanzar(MAPA_CARGA.esperaMs + MAPA_CARGA.minimoMs + 500)
    expect(result.current).toBe('esqueleto')
    rerender({ cargando: false })
    avanzar(0)
    expect(result.current).toBe('saliendo')
  })

  it('con «reducir movimiento» no hay fundido: del esqueleto pasa directo al contenido', () => {
    simularMovimientoReducido(true)
    const { result, rerender } = renderHook(({ cargando }) => useCargaSinParpadeo(cargando), {
      initialProps: { cargando: true },
    })
    avanzar(MAPA_CARGA.esperaMs + MAPA_CARGA.minimoMs)
    rerender({ cargando: false })
    avanzar(0)
    expect(result.current).toBe('contenido')
  })

  it('una carga nueva (reintentar) vuelve a esperar antes de mostrar el esqueleto', () => {
    const { result, rerender } = renderHook(({ cargando }) => useCargaSinParpadeo(cargando), {
      initialProps: { cargando: false },
    })
    rerender({ cargando: true })
    expect(result.current).toBe('espera')
    avanzar(MAPA_CARGA.esperaMs)
    expect(result.current).toBe('esqueleto')
  })

  it('si otra carga empieza durante el fundido, el esqueleto vuelve y cumple de nuevo su mínimo', () => {
    const { result, rerender } = renderHook(({ cargando }) => useCargaSinParpadeo(cargando), {
      initialProps: { cargando: true },
    })
    avanzar(MAPA_CARGA.esperaMs + MAPA_CARGA.minimoMs)
    rerender({ cargando: false })
    avanzar(0)
    expect(result.current).toBe('saliendo')

    rerender({ cargando: true })
    expect(result.current).toBe('esqueleto')
    rerender({ cargando: false })
    avanzar(MAPA_CARGA.minimoMs - 1)
    expect(result.current).toBe('esqueleto')
    avanzar(1)
    expect(result.current).toBe('saliendo')
  })

  it('un reloj viejo que vence tarde no trae de vuelta el esqueleto sobre el contenido', () => {
    // React puede limpiar el efecto un instante después de dibujar. Si en ese hueco vence el reloj
    // de la espera, no debe pisar el contenido que ya se mostró: aquí la limpieza nunca llega.
    const sinLimpieza = vi.spyOn(globalThis, 'clearTimeout').mockImplementation(() => {})
    const { result, rerender } = renderHook(({ cargando }) => useCargaSinParpadeo(cargando), {
      initialProps: { cargando: true },
    })
    avanzar(MAPA_CARGA.esperaMs - 1)
    rerender({ cargando: false })
    expect(result.current).toBe('contenido')
    avanzar(MAPA_CARGA.esperaMs + MAPA_CARGA.minimoMs + MAPA_CARGA.fundidoMs)
    expect(result.current).toBe('contenido')
    sinLimpieza.mockRestore()
  })

  it('al desmontar no deja temporizadores pendientes', () => {
    const { unmount } = renderHook(() => useCargaSinParpadeo(true))
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
