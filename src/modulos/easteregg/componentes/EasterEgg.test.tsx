import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useNavigate } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EASTER_EGG } from '@/config/easteregg'
import { EasterEgg } from './EasterEgg'

class AudioFalso {
  static creados: AudioFalso[] = []
  // Cuántos play() seguidos rechaza el «navegador» antes de dejar sonar
  static rechazos = 0
  volume = 1
  loop = false
  paused = true
  play = vi.fn(() => {
    if (AudioFalso.rechazos > 0) {
      AudioFalso.rechazos -= 1
      return Promise.reject(new DOMException('bloqueado', 'NotAllowedError'))
    }
    this.paused = false
    return Promise.resolve()
  })
  pause = vi.fn(() => {
    this.paused = true
  })
  constructor(public src: string) {
    AudioFalso.creados.push(this)
  }
}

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
  const crearAudio = (url: string) => new AudioFalso(url) as unknown as HTMLAudioElement
  render(
    <MemoryRouter initialEntries={[inicial]}>
      <Navegador />
      <EasterEgg aleatorio={aleatorio} crearAudio={crearAudio} />
    </MemoryRouter>,
  )
}

const ir = (nombre: string) => fireEvent.click(screen.getByRole('button', { name: nombre }))
const capa = () => screen.queryByRole('dialog')

describe('EasterEgg', () => {
  beforeEach(() => {
    AudioFalso.creados = []
    AudioFalso.rechazos = 0
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('al cargar la página por primera vez no sortea ni sale, aunque el azar lo permita', () => {
    const azar = vi.fn(() => 0)
    montar(azar)
    expect(azar).not.toHaveBeenCalled()
    expect(capa()).not.toBeInTheDocument()
    expect(AudioFalso.creados).toHaveLength(0)
  })

  it('al cambiar de página con suerte muestra el árbol, sin conversación', async () => {
    montar(() => 0)
    ir('ir al mapa')
    const dialogo = await screen.findByRole('dialog')
    expect(dialogo.querySelector('img')).toHaveAttribute('src', expect.stringContaining('.gif'))
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(dialogo.querySelectorAll('button')).toHaveLength(0)
  })

  it('al cambiar de página sin suerte no pasa nada y ni se crea la música', () => {
    const azar = vi.fn(() => 0.5)
    montar(azar)
    ir('ir al mapa')
    expect(azar).toHaveBeenCalledTimes(1)
    expect(capa()).not.toBeInTheDocument()
    expect(AudioFalso.creados).toHaveLength(0)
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

  it('la música es el mp3, en bucle, con volumen razonable, y suena al aparecer', async () => {
    montar(() => 0)
    ir('ir al mapa')
    await screen.findByRole('dialog')
    expect(AudioFalso.creados).toHaveLength(1)
    const [audio] = AudioFalso.creados
    expect(audio.src).toContain('.mp3')
    expect(audio.loop).toBe(true)
    expect(audio.volume).toBe(EASTER_EGG.volumen)
    expect(audio.play).toHaveBeenCalledTimes(1)
  })

  it('si el navegador rechaza el audio, arranca con el siguiente gesto y sin errores', async () => {
    AudioFalso.rechazos = 1
    montar(() => 0)
    ir('ir al mapa')
    await screen.findByRole('dialog')
    const [audio] = AudioFalso.creados
    await act(async () => {})
    expect(audio.play).toHaveBeenCalledTimes(1)
    fireEvent.pointerDown(window)
    await act(async () => {})
    expect(audio.play).toHaveBeenCalledTimes(2)
    // Un segundo gesto ya no vuelve a empezar la pista
    fireEvent.pointerDown(window)
    expect(audio.play).toHaveBeenCalledTimes(2)
  })

  it('una vez que sale se queda y no se vuelve a sortear', async () => {
    const azar = vi.fn(() => 0)
    montar(azar)
    ir('ir al mapa')
    await screen.findByRole('dialog')
    azar.mockClear()
    ir('ir a especies')
    expect(azar).not.toHaveBeenCalled()
    expect(capa()).toBeInTheDocument()
    expect(AudioFalso.creados).toHaveLength(1)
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

  it('al desmontarse pausa la música', async () => {
    const { unmount } = render(
      <MemoryRouter>
        <Navegador />
        <EasterEgg
          aleatorio={() => 0}
          crearAudio={(url) => new AudioFalso(url) as unknown as HTMLAudioElement}
        />
      </MemoryRouter>,
    )
    ir('ir al mapa')
    await screen.findByRole('dialog')
    unmount()
    expect(AudioFalso.creados[0].pause).toHaveBeenCalled()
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
