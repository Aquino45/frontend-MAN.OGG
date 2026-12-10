import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useNavigate } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EASTER_EGG_DURACION_MS } from '@/config/easteregg'
import { CROSSFADE_MS, FUNDIDO_REDUCIDO_MS } from '@/config/transicionEasterEgg'
import { EasterEgg } from './EasterEgg'

function Navegador() {
  const navegar = useNavigate()
  return (
    <>
      <button onClick={() => navegar('/mapa')}>ir al mapa</button>
      <button onClick={() => navegar('/especies')}>ir a especies</button>
    </>
  )
}
const montar = () =>
  render(
    <MemoryRouter>
      <Navegador />
      <EasterEgg aleatorio={() => 0} />
    </MemoryRouter>,
  )
const ir = (nombre: string) => fireEvent.click(screen.getByRole('button', { name: nombre }))
const capa = () => document.querySelector<HTMLElement>('.easteregg')
const avanzar = (ms: number) => act(() => void vi.advanceTimersByTime(ms))
const reducirMovimiento = () => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  vi.stubGlobal('matchMedia', (consulta: string) => ({
    matches: consulta.includes('reduce'),
    media: consulta,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

const duracionSalida = () => capa()!.style.getPropertyValue('--salida-duracion')

describe('EasterEgg: salida con crossfade', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('mientras se muestra no está saliendo', () => {
    montar()
    ir('ir al mapa')
    expect(capa()).not.toHaveClass('easteregg--saliendo')
  })

  it('a los 10000 ms no desaparece en seco: se funde durante CROSSFADE_MS', () => {
    montar()
    ir('ir al mapa')
    avanzar(EASTER_EGG_DURACION_MS)
    expect(capa()).toHaveClass('easteregg--saliendo')
    expect(duracionSalida()).toBe(`${CROSSFADE_MS}ms`)
  })

  it('no hay vidrio roto: ni fragmentos ni grietas, y el contenido se funde entero', () => {
    montar()
    ir('ir al mapa')
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(capa()).toHaveClass('easteregg--saliendo')
    expect(document.querySelector('.easteregg__rotura')).toBeNull()
    expect(document.querySelector('.easteregg__fragmento')).toBeNull()
    expect(document.querySelector('.easteregg__grietas')).toBeNull()
    expect(document.querySelectorAll('.easteregg__imagen')).toHaveLength(1)
  })

  it('al salir es decorativa: aria-hidden y ya no es un diálogo modal', () => {
    montar()
    ir('ir al mapa')
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(capa()).toHaveAttribute('aria-hidden', 'true')
    expect(capa()).not.toHaveAttribute('aria-modal', 'true')
    expect(capa()).not.toHaveAttribute('role', 'dialog')
  })

  it('al terminar el crossfade se elimina la capa y no quedan temporizadores', () => {
    montar()
    ir('ir al mapa')
    avanzar(EASTER_EGG_DURACION_MS)
    avanzar(CROSSFADE_MS - 1)
    expect(capa()).not.toBeNull()
    avanzar(1)
    expect(capa()).toBeNull()
    avanzar(1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('un segundo Escape durante la salida no la reinicia ni la alarga', () => {
    montar()
    ir('ir al mapa')
    fireEvent.keyDown(window, { key: 'Escape' })
    avanzar(300)
    fireEvent.keyDown(window, { key: 'Escape' })
    avanzar(CROSSFADE_MS - 300)
    expect(capa()).toBeNull()
  })

  it('si la persona navega durante la salida, todo se limpia al instante', () => {
    montar()
    ir('ir al mapa')
    fireEvent.keyDown(window, { key: 'Escape' })
    avanzar(200)
    ir('ir a especies')
    expect(capa()).toBeNull()
    avanzar(1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('si se desmonta durante la salida, se limpian los temporizadores', () => {
    const { unmount } = montar()
    ir('ir al mapa')
    fireEvent.keyDown(window, { key: 'Escape' })
    unmount()
    avanzar(1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('tras salir, un nuevo cambio de página con suerte lo vuelve a mostrar entero', () => {
    montar()
    ir('ir al mapa')
    fireEvent.keyDown(window, { key: 'Escape' })
    avanzar(CROSSFADE_MS)
    ir('ir a especies')
    expect(capa()).not.toHaveClass('easteregg--saliendo')
  })

  it('con «reducir movimiento» el fundido es de 200 ms', () => {
    reducirMovimiento()
    montar()
    ir('ir al mapa')
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(duracionSalida()).toBe(`${FUNDIDO_REDUCIDO_MS}ms`)
    avanzar(FUNDIDO_REDUCIDO_MS - 1)
    expect(capa()).not.toBeNull()
    avanzar(1)
    expect(capa()).toBeNull()
  })
})
