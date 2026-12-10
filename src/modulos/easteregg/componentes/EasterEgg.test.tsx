import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, useNavigate } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  EASTER_EGG,
  EASTER_EGG_DURACION_MS,
  EASTER_EGG_VERSICULO,
  PROBABILIDAD_EASTER_EGG,
} from '@/config/easteregg'
import { FUNDIDO_REDUCIDO_MS, ROTURA_TOTAL_MS } from '@/config/transicionEasterEgg'
import { EasterEgg } from './EasterEgg'

function Navegador() {
  const navegar = useNavigate()
  return (
    <>
      <button onClick={() => navegar('/mapa')}>ir al mapa</button>
      <button onClick={() => navegar('/especies')}>ir a especies</button>
      <button onClick={() => navegar('/?sector=1')}>cambiar consulta</button>
    </>
  )
}

function montar(aleatorio: () => number, inicial = '/') {
  render(
    <MemoryRouter initialEntries={[inicial]}>
      <Navegador />
      <EasterEgg aleatorio={aleatorio} />
    </MemoryRouter>,
  )
}

const ir = (nombre: string) => fireEvent.click(screen.getByRole('button', { name: nombre }))
const capa = () => document.querySelector<HTMLElement>('.easteregg')

describe('EasterEgg', () => {
  beforeEach(() => {})
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('al cargar la página por primera vez no sortea ni sale, aunque el azar lo permita', () => {
    const azar = vi.fn(() => 0)
    montar(azar)
    expect(azar).not.toHaveBeenCalled()
    expect(capa()).not.toBeInTheDocument()
  })

  it('al cambiar de página con suerte muestra el árbol, sin conversación', async () => {
    montar(() => 0)
    ir('ir al mapa')
    const dialogo = await screen.findByRole('dialog')
    expect(dialogo.querySelector('img')).toHaveAttribute('src', expect.stringContaining('.gif'))
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(dialogo.querySelectorAll('button')).toHaveLength(0)
  })

  it('al cambiar de página sin suerte no pasa nada', () => {
    const azar = vi.fn(() => 0.5)
    montar(azar)
    ir('ir al mapa')
    expect(azar).toHaveBeenCalledTimes(1)
    expect(capa()).not.toBeInTheDocument()
  })

  it('un cambio solo de la consulta (?sector=) no cuenta como cambiar de página', () => {
    const azar = vi.fn(() => 0)
    montar(azar, '/mapa')
    ir('cambiar consulta')
    // «/?sector=1» cambia de ruta (de /mapa a /), pero volver a la misma ruta con otra consulta no
    azar.mockClear()
    ir('cambiar consulta')
    expect(azar).not.toHaveBeenCalled()
  })

  it('con «reducir movimiento» el árbol sale quieto', async () => {
    // jsdom no dibuja en lienzos: sin contexto se usa la imagen tal cual
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    vi.stubGlobal('matchMedia', (consulta: string) => ({
      matches: consulta.includes('reduce'),
      media: consulta,
      addEventListener: () => {},
      removeEventListener: () => {},
    }))
    montar(() => 0)
    ir('ir al mapa')
    expect(await screen.findByRole('dialog')).toHaveAttribute('data-movimiento', 'reducido')
  })

  it('con movimiento normal el árbol se anima', async () => {
    montar(() => 0)
    ir('ir al mapa')
    expect(await screen.findByRole('dialog')).toHaveAttribute('data-movimiento', 'normal')
  })
})

describe('EasterEgg: tamaño del árbol', () => {
  it('queda centrado con medidas de la constante, no a pantalla completa', async () => {
    montar(() => 0)
    ir('ir al mapa')
    const dialogo = await screen.findByRole('dialog')
    expect(dialogo.style.getPropertyValue('--easteregg-alto-max')).toBe(
      `${EASTER_EGG.alturaMaximaVh}vh`,
    )
    expect(dialogo.style.getPropertyValue('--easteregg-ancho-max')).toBe(
      `${EASTER_EGG.anchoMaximoVw}vw`,
    )
  })

  it('la altura máxima es cercana al 40 % de la ventana y el volumen es 0,4', () => {
    expect(EASTER_EGG.alturaMaximaVh).toBe(40)
    expect(EASTER_EGG.volumen).toBe(0.4)
  })
})

describe('EasterEgg: duración fija', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  const avanzar = (ms: number) => act(() => void vi.advanceTimersByTime(ms))
  // React deja algún temporizador propio un instante: se deja pasar 1 ms y no debe quedar ninguno
  const sinPendientes = () => {
    avanzar(1)
    return vi.getTimerCount()
  }

  it('la duración es una constante con nombre: 10000 ms (10 s), y la probabilidad es de 0,777 %', () => {
    expect(EASTER_EGG_DURACION_MS).toBe(10000)
    expect(PROBABILIDAD_EASTER_EGG).toBe(0.00777)
  })

  it('sigue entero a los 9999 ms; a los 10000 ms empieza a romperse y al terminar la transición ya no está', () => {
    montar(() => 0)
    ir('ir al mapa')
    expect(capa()).toBeInTheDocument()
    avanzar(9999)
    expect(capa()).not.toHaveClass('easteregg--saliendo')
    // Que el GIF termine o se repita no lo cierra ni lo alarga
    fireEvent.load(capa()!.querySelector('img') as HTMLImageElement)
    expect(capa()).not.toHaveClass('easteregg--saliendo')
    avanzar(1)
    expect(capa()).toHaveClass('easteregg--saliendo')
    avanzar(ROTURA_TOTAL_MS - 1)
    expect(capa()).toBeInTheDocument()
    avanzar(1)
    expect(capa()).not.toBeInTheDocument()
  })

  it('al cerrarse no queda ningún temporizador', () => {
    montar(() => 0)
    ir('ir al mapa')
    avanzar(EASTER_EGG_DURACION_MS)
    avanzar(ROTURA_TOTAL_MS)
    expect(capa()).not.toBeInTheDocument()
    expect(sinPendientes()).toBe(0)
  })

  it('con «reducir movimiento» se cierra con un fundido corto: a los 10000 ms + 200 ms', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    vi.stubGlobal('matchMedia', (consulta: string) => ({
      matches: consulta.includes('reduce'),
      media: consulta,
      addEventListener: () => {},
      removeEventListener: () => {},
    }))
    montar(() => 0)
    ir('ir al mapa')
    expect(capa()).toHaveAttribute('data-movimiento', 'reducido')
    avanzar(EASTER_EGG_DURACION_MS)
    expect(capa()).toHaveClass('easteregg--fundido')
    avanzar(FUNDIDO_REDUCIDO_MS - 1)
    expect(capa()).toBeInTheDocument()
    avanzar(1)
    expect(capa()).not.toBeInTheDocument()
  })

  it('con el teclado: Escape lo cierra antes (con la transición) y los temporizadores se limpian', () => {
    montar(() => 0)
    ir('ir al mapa')
    avanzar(1000)
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(capa()).toHaveClass('easteregg--saliendo')
    avanzar(ROTURA_TOTAL_MS)
    expect(capa()).not.toBeInTheDocument()
    expect(sinPendientes()).toBe(0)
  })

  it('otras teclas no lo cierran', () => {
    montar(() => 0)
    ir('ir al mapa')
    fireEvent.keyDown(window, { key: 'Enter' })
    fireEvent.keyDown(window, { key: 'a' })
    expect(capa()).toBeInTheDocument()
  })

  it('si la persona navega a otra página, se cierra y el temporizador se limpia', () => {
    const azar = vi.fn(() => 0)
    montar(azar)
    ir('ir al mapa')
    azar.mockClear()
    ir('ir a especies')
    expect(capa()).not.toBeInTheDocument()
    expect(sinPendientes()).toBe(0)
    // Esa navegación solo lo cerró: no hace otro sorteo
    expect(azar).not.toHaveBeenCalled()
  })

  it('al desmontarse limpia el temporizador y no cierra nada después', () => {
    const { unmount } = render(
      <MemoryRouter>
        <Navegador />
        <EasterEgg aleatorio={() => 0} />
      </MemoryRouter>,
    )
    ir('ir al mapa')
    unmount()
    expect(sinPendientes()).toBe(0)
  })

  it('tras cerrarse, un nuevo cambio de página con suerte vuelve a mostrarlo otros 10000 ms', () => {
    montar(() => 0)
    ir('ir al mapa')
    avanzar(EASTER_EGG_DURACION_MS)
    avanzar(ROTURA_TOTAL_MS)
    expect(capa()).not.toBeInTheDocument()
    ir('ir a especies')
    expect(capa()).toBeInTheDocument()
    avanzar(EASTER_EGG_DURACION_MS - 1)
    expect(capa()).not.toHaveClass('easteregg--saliendo')
    avanzar(1)
    avanzar(ROTURA_TOTAL_MS)
    expect(capa()).not.toBeInTheDocument()
  })

  it('sin suerte nunca arranca un temporizador', () => {
    montar(() => 0.5)
    ir('ir al mapa')
    expect(sinPendientes()).toBe(0)
  })
})

describe('EasterEgg: versículo', () => {
  beforeEach(() => {})
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('el versículo y su cita salen de constantes: Josué 1:9, Reina-Valera 1960, en español', () => {
    expect(EASTER_EGG_VERSICULO.texto).toBe(
      'Mira que te mando que te esfuerces y seas valiente; no temas ni desmayes, porque Jehová tu Dios estará contigo en dondequiera que vayas.',
    )
    expect(EASTER_EGG_VERSICULO.cita).toBe('Josué 1:9')
    expect(EASTER_EGG_VERSICULO.version).toBe('Reina-Valera 1960')
    expect(EASTER_EGG_VERSICULO.idioma).toBe('es')
  })

  it('mientras se muestra, el versículo y su cita están en texto, con lang="es"', async () => {
    montar(() => 0)
    ir('ir al mapa')
    const dialogo = await screen.findByRole('dialog')
    const versiculo = within(dialogo).getByText(EASTER_EGG_VERSICULO.texto)
    expect(versiculo.closest('[lang]')).toHaveAttribute('lang', 'es')
    expect(within(dialogo).getByText(/Josué 1:9/)).toHaveTextContent('Reina-Valera 1960')
    // Sin botones: el texto no tapa nada que se pueda pulsar
    expect(dialogo.querySelectorAll('button')).toHaveLength(0)
  })

  it('un lector de pantalla lo anuncia con cortesía: región role="status" (aria-live polite)', async () => {
    montar(() => 0)
    ir('ir al mapa')
    const dialogo = await screen.findByRole('dialog')
    const region = within(dialogo).getByRole('status')
    expect(region).toHaveAttribute('aria-live', 'polite')
    expect(region).toHaveTextContent(EASTER_EGG_VERSICULO.texto)
    expect(region).toHaveTextContent(EASTER_EGG_VERSICULO.cita)
  })

  it('el versículo está presente mientras dura (9999 ms) y se va con la capa al terminar la transición', () => {
    vi.useFakeTimers()
    montar(() => 0)
    ir('ir al mapa')
    expect(screen.getByText(EASTER_EGG_VERSICULO.texto)).toBeInTheDocument()
    act(() => void vi.advanceTimersByTime(9999))
    expect(screen.getByText(EASTER_EGG_VERSICULO.texto)).toBeInTheDocument()
    // A los 10000 ms empieza la transición: el versículo se va con los fragmentos
    act(() => void vi.advanceTimersByTime(1))
    act(() => void vi.advanceTimersByTime(ROTURA_TOTAL_MS))
    expect(screen.queryByText(EASTER_EGG_VERSICULO.texto)).not.toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('con «reducir movimiento» el versículo también se ve', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    vi.stubGlobal('matchMedia', (consulta: string) => ({
      matches: consulta.includes('reduce'),
      media: consulta,
      addEventListener: () => {},
      removeEventListener: () => {},
    }))
    montar(() => 0)
    ir('ir al mapa')
    expect(await screen.findByText(EASTER_EGG_VERSICULO.texto)).toBeInTheDocument()
  })

  it('Escape quita la capa y el versículo al terminar la transición', () => {
    vi.useFakeTimers()
    montar(() => 0)
    ir('ir al mapa')
    fireEvent.keyDown(window, { key: 'Escape' })
    act(() => void vi.advanceTimersByTime(ROTURA_TOTAL_MS))
    expect(screen.queryByText(EASTER_EGG_VERSICULO.texto)).not.toBeInTheDocument()
  })
})

describe('EasterEgg: hojas que caen', () => {
  beforeEach(() => {})
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  const reducirMovimiento = () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    vi.stubGlobal('matchMedia', (consulta: string) => ({
      matches: consulta.includes('reduce'),
      media: consulta,
      addEventListener: () => {},
      removeEventListener: () => {},
    }))
  }

  it('hay entre 8 y 14 hojas, en una capa decorativa con aria-hidden y sin nada pulsable', async () => {
    montar(() => 0)
    ir('ir al mapa')
    const dialogo = await screen.findByRole('dialog')
    const capa = dialogo.querySelector('.easteregg__hojas')
    expect(capa).toHaveAttribute('aria-hidden', 'true')
    const hojas = capa!.querySelectorAll('.easteregg__hoja')
    expect(hojas.length).toBeGreaterThanOrEqual(8)
    expect(hojas.length).toBeLessThanOrEqual(14)
    expect(capa!.textContent).toBe('')
    expect(capa!.querySelectorAll('a, button, input, [tabindex]')).toHaveLength(0)
    for (const hoja of hojas)
      expect(hoja.querySelector('svg')).toHaveAttribute('focusable', 'false')
  })

  it('con las hojas, el versículo sigue presente y la capa conserva su nombre y sus botones (ninguno)', async () => {
    montar(() => 0)
    ir('ir al mapa')
    const dialogo = await screen.findByRole('dialog')
    expect(within(dialogo).getByText(EASTER_EGG_VERSICULO.texto)).toBeInTheDocument()
    expect(within(dialogo).getByRole('status')).toHaveTextContent(EASTER_EGG_VERSICULO.cita)
    // Las hojas están fuera de la región que se anuncia
    expect(within(dialogo).getByRole('status').querySelector('.easteregg__hoja')).toBeNull()
  })

  it('«reducir movimiento» las desactiva: solo el texto sobre el fondo estático', async () => {
    reducirMovimiento()
    montar(() => 0)
    ir('ir al mapa')
    const dialogo = await screen.findByRole('dialog')
    expect(dialogo).toHaveAttribute('data-movimiento', 'reducido')
    expect(dialogo.querySelectorAll('.easteregg__hoja')).toHaveLength(0)
    expect(within(dialogo).getByText(EASTER_EGG_VERSICULO.texto)).toBeInTheDocument()
  })

  it('las hojas se van con la capa al terminar la transición', () => {
    vi.useFakeTimers()
    montar(() => 0)
    ir('ir al mapa')
    expect(document.querySelectorAll('.easteregg__hoja').length).toBeGreaterThan(0)
    act(() => void vi.advanceTimersByTime(9999))
    expect(document.querySelectorAll('.easteregg__hoja').length).toBeGreaterThan(0)
    act(() => void vi.advanceTimersByTime(1))
    act(() => void vi.advanceTimersByTime(ROTURA_TOTAL_MS))
    expect(document.querySelectorAll('.easteregg__hoja')).toHaveLength(0)
    vi.useRealTimers()
  })
})
