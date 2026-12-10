import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useNavigate } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EASTER_EGG_DURACION_MS } from '@/config/easteregg'
import {
  FUNDIDO_REDUCIDO_MS,
  ROTURA_FRAGMENTOS,
  ROTURA_TOTAL_MS,
} from '@/config/transicionEasterEgg'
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
const fragmentos = () => document.querySelectorAll('.easteregg__fragmento')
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

describe('EasterEgg: transición de salida (ventana que se rompe)', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('mientras se muestra no hay fragmentos ni grietas', () => {
    montar()
    ir('ir al mapa')
    expect(capa()).not.toHaveClass('easteregg--saliendo')
    expect(fragmentos()).toHaveLength(0)
    expect(document.querySelector('.easteregg__rotura')).toBeNull()
  })

  it('se dispara al cerrar (a los 10000 ms): no desaparece en seco, se divide en los fragmentos', () => {
    montar()
    ir('ir al mapa')
    avanzar(EASTER_EGG_DURACION_MS)
    expect(capa()).toHaveClass('easteregg--saliendo')
    expect(fragmentos()).toHaveLength(ROTURA_FRAGMENTOS)
    expect(document.querySelector('.easteregg__grietas')).not.toBeNull()
  })

  it('Escape también la dispara', () => {
    montar()
    ir('ir al mapa')
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(capa()).toHaveClass('easteregg--saliendo')
    expect(fragmentos()).toHaveLength(ROTURA_FRAGMENTOS)
  })

  it('cada fragmento es un polígono (clip-path) con su desplazamiento, giro y retardo, y todo es decorativo', () => {
    montar()
    ir('ir al mapa')
    fireEvent.keyDown(window, { key: 'Escape' })
    const rotura = document.querySelector('.easteregg__rotura')
    expect(rotura).toHaveAttribute('aria-hidden', 'true')
    expect(capa()).toHaveAttribute('aria-hidden', 'true')
    for (const fragmento of fragmentos()) {
      const estilo = (fragmento as HTMLElement).style
      expect(estilo.getPropertyValue('--fragmento-clip')).toMatch(/^polygon\(/)
      expect(estilo.getPropertyValue('--fragmento-dx')).toMatch(/vw$/)
      expect(estilo.getPropertyValue('--fragmento-dy')).toMatch(/vh$/)
      expect(estilo.getPropertyValue('--fragmento-giro')).toMatch(/deg$/)
      expect(estilo.getPropertyValue('--fragmento-retardo')).toMatch(/ms$/)
    }
    expect(rotura!.querySelectorAll('a, button, input, [tabindex]')).toHaveLength(0)
  })

  it('cada fragmento lleva la imagen y el versículo del easter egg (el cristal que se rompe)', () => {
    montar()
    ir('ir al mapa')
    fireEvent.keyDown(window, { key: 'Escape' })
    for (const fragmento of fragmentos()) {
      expect(fragmento.querySelector('img')).toHaveAttribute('alt', '')
      expect(fragmento.textContent).toMatch(/Josué 1:9/)
      expect(fragmento.querySelector('[role="status"]')).toBeNull()
    }
  })

  it('el punto de impacto es el centro, o donde está el cursor', () => {
    montar()
    ir('ir al mapa')
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(document.querySelector('.easteregg__rotura')).toHaveAttribute('data-impacto', '50,50')
  })

  it('con el cursor en otro lugar, el impacto es ese lugar (en % de la ventana)', () => {
    montar()
    ir('ir al mapa')
    fireEvent.pointerMove(window, {
      clientX: window.innerWidth / 4,
      clientY: window.innerHeight / 2,
    })
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(document.querySelector('.easteregg__rotura')).toHaveAttribute('data-impacto', '25,50')
  })

  it('no bloquea clics durante la transición: la capa deja de ser modal y se marca como saliendo', () => {
    montar()
    ir('ir al mapa')
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(capa()).toHaveAttribute('aria-hidden', 'true')
    expect(capa()).not.toHaveAttribute('aria-modal', 'true')
    expect(capa()).not.toHaveAttribute('role', 'dialog')
  })

  it('al terminar la transición se eliminan la capa y todos los nodos de la rotura', () => {
    montar()
    ir('ir al mapa')
    avanzar(EASTER_EGG_DURACION_MS)
    avanzar(ROTURA_TOTAL_MS - 1)
    expect(fragmentos()).toHaveLength(ROTURA_FRAGMENTOS)
    avanzar(1)
    expect(capa()).toBeNull()
    expect(fragmentos()).toHaveLength(0)
    expect(document.querySelector('.easteregg__rotura')).toBeNull()
    expect(document.querySelector('.easteregg__grietas')).toBeNull()
  })

  it('no queda ningún temporizador al terminar', () => {
    montar()
    ir('ir al mapa')
    avanzar(EASTER_EGG_DURACION_MS)
    avanzar(ROTURA_TOTAL_MS + 1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('un segundo Escape durante la transición no la reinicia ni la alarga', () => {
    montar()
    ir('ir al mapa')
    fireEvent.keyDown(window, { key: 'Escape' })
    avanzar(300)
    fireEvent.keyDown(window, { key: 'Escape' })
    avanzar(ROTURA_TOTAL_MS - 300)
    expect(capa()).toBeNull()
  })

  it('si la persona navega durante la transición, todo se limpia al instante', () => {
    montar()
    ir('ir al mapa')
    fireEvent.keyDown(window, { key: 'Escape' })
    avanzar(200)
    ir('ir a especies')
    expect(capa()).toBeNull()
    expect(fragmentos()).toHaveLength(0)
    avanzar(1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('si se desmonta durante la transición, se limpian los temporizadores', () => {
    const { unmount } = montar()
    ir('ir al mapa')
    fireEvent.keyDown(window, { key: 'Escape' })
    unmount()
    avanzar(1)
    expect(vi.getTimerCount()).toBe(0)
    expect(document.querySelectorAll('.easteregg')).toHaveLength(0)
  })

  it('tras la transición, un nuevo cambio de página con suerte vuelve a mostrar el easter egg entero', () => {
    montar()
    ir('ir al mapa')
    fireEvent.keyDown(window, { key: 'Escape' })
    avanzar(ROTURA_TOTAL_MS)
    ir('ir a especies')
    expect(capa()).not.toHaveClass('easteregg--saliendo')
    expect(fragmentos()).toHaveLength(0)
  })

  describe('con «reducir movimiento»', () => {
    it('no hay fragmentos ni grietas: un fundido corto de opacidad de 200 ms', () => {
      reducirMovimiento()
      montar()
      ir('ir al mapa')
      fireEvent.keyDown(window, { key: 'Escape' })
      expect(capa()).toHaveClass('easteregg--fundido')
      expect(capa()).not.toHaveClass('easteregg--saliendo')
      expect(fragmentos()).toHaveLength(0)
      expect(document.querySelector('.easteregg__rotura')).toBeNull()
      avanzar(FUNDIDO_REDUCIDO_MS - 1)
      expect(capa()).not.toBeNull()
      avanzar(1)
      expect(capa()).toBeNull()
    })

    it('el fundido también la dispara a los 10000 ms y no deja temporizadores', () => {
      reducirMovimiento()
      montar()
      ir('ir al mapa')
      avanzar(EASTER_EGG_DURACION_MS)
      expect(capa()).toHaveClass('easteregg--fundido')
      avanzar(FUNDIDO_REDUCIDO_MS)
      expect(capa()).toBeNull()
      expect(vi.getTimerCount()).toBe(0)
    })
  })
})
