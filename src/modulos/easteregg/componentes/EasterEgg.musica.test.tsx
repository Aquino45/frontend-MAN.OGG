import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, useNavigate } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EASTER_EGG_DURACION_MS } from '@/config/easteregg'
import { MUSICA_FADE_MS, ROTURA_TOTAL_MS } from '@/config/transicionEasterEgg'
import {
  MUSICA_EASTER_EGG,
  MUSICA_ESPERA_AUTOPLAY_MS,
  MUSICA_INICIO_S,
  TEXTOS_MUSICA,
} from '@/config/musicaEasterEgg'
import { reiniciarCargaYoutube } from '../lib/youtube'
import { EasterEgg } from './EasterEgg'

// Un YT.Player de mentira: guarda lo que se le pide y deja disparar sus eventos a mano
interface Opciones {
  host: string
  videoId: string
  playerVars: Record<string, number | string>
  events: Record<string, (evento: { target: unknown; data?: number }) => void>
}
class JugadorFalso {
  static creados: JugadorFalso[] = []
  playVideo = vi.fn()
  stopVideo = vi.fn()
  destroy = vi.fn()
  setVolume = vi.fn()
  iframe = document.createElement('iframe')
  getIframe = vi.fn(() => this.iframe)
  constructor(
    public destino: HTMLElement,
    public opciones: Opciones,
  ) {
    JugadorFalso.creados.push(this)
  }
  emitir(evento: string, data?: number) {
    act(() => this.opciones.events[evento]?.({ target: this, data }))
  }
}
const instalarYoutube = () => {
  window.YT = {
    Player: JugadorFalso,
    PlayerState: { UNSTARTED: -1, ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3, CUED: 5 },
  } as unknown as NonNullable<typeof window.YT>
}
const SCRIPT = `script[src="${MUSICA_EASTER_EGG.urlApi}"]`
// YouTube avisa que su API está lista
const apiLista = async () => {
  instalarYoutube()
  await act(async () => window.onYouTubeIframeAPIReady?.())
}

function Navegador() {
  const navegar = useNavigate()
  return (
    <>
      <button onClick={() => navegar('/mapa')}>ir al mapa</button>
      <button onClick={() => navegar('/especies')}>ir a especies</button>
    </>
  )
}
function montar(aleatorio: () => number = () => 0) {
  return render(
    <MemoryRouter>
      <Navegador />
      <EasterEgg aleatorio={aleatorio} />
    </MemoryRouter>,
  )
}
const ir = (nombre: string) => fireEvent.click(screen.getByRole('button', { name: nombre }))
const capa = () => document.querySelector<HTMLElement>('.easteregg')
const reducirMovimiento = () => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  vi.stubGlobal('matchMedia', (consulta: string) => ({
    matches: consulta.includes('reduce'),
    media: consulta,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

describe('EasterEgg: música de YouTube', () => {
  beforeEach(() => {
    JugadorFalso.creados = []
    reiniciarCargaYoutube()
    delete window.YT
    delete window.onYouTubeIframeAPIReady
    document.querySelectorAll(SCRIPT).forEach((script) => script.remove())
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    document.querySelectorAll(SCRIPT).forEach((script) => script.remove())
  })

  it('al cargar la página, y al cambiar de página sin suerte, no se carga nada de YouTube', () => {
    montar(() => 0.5)
    expect(document.querySelector(SCRIPT)).toBeNull()
    ir('ir al mapa')
    expect(capa()).not.toBeInTheDocument()
    expect(document.querySelector(SCRIPT)).toBeNull()
    expect(document.querySelector('iframe')).toBeNull()
  })

  it('el script de la API se carga solo cuando aparece el easter egg', () => {
    montar()
    expect(document.querySelector(SCRIPT)).toBeNull()
    ir('ir al mapa')
    expect(capa()).toBeInTheDocument()
    expect(document.querySelectorAll(SCRIPT)).toHaveLength(1)
  })

  it('crea el reproductor con youtube-nocookie, el video y los parámetros pedidos', async () => {
    montar()
    ir('ir al mapa')
    expect(JugadorFalso.creados).toHaveLength(0)
    await apiLista()
    expect(JugadorFalso.creados).toHaveLength(1)
    const { opciones } = JugadorFalso.creados[0]
    expect(opciones.host).toBe('https://www.youtube-nocookie.com')
    expect(opciones.videoId).toBe('k22qHUma93k')
    expect(opciones.playerVars).toMatchObject({
      start: MUSICA_INICIO_S,
      controls: 0,
      rel: 0,
      playsinline: 1,
      modestbranding: 1,
    })
  })

  it('el video no se ve: va en un contenedor diminuto, aria-hidden, dentro de la capa', async () => {
    montar()
    ir('ir al mapa')
    await apiLista()
    const destino = JugadorFalso.creados[0].destino
    const contenedor = destino.closest('.easteregg__musica-video')
    expect(contenedor).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByRole('dialog').contains(contenedor)).toBe(true)
  })

  it('cuando está listo lo reproduce con el volumen del easter egg y su iframe no recibe el foco', async () => {
    montar()
    ir('ir al mapa')
    await apiLista()
    const jugador = JugadorFalso.creados[0]
    jugador.emitir('onReady')
    expect(jugador.playVideo).toHaveBeenCalledTimes(1)
    expect(jugador.setVolume).toHaveBeenCalledWith(40)
    expect(jugador.iframe.tabIndex).toBe(-1)
  })

  it('si suena (estado PLAYING) no hay botón', async () => {
    vi.useFakeTimers()
    montar()
    ir('ir al mapa')
    await apiLista()
    const jugador = JugadorFalso.creados[0]
    jugador.emitir('onReady')
    jugador.emitir('onStateChange', 1)
    act(() => void vi.advanceTimersByTime(MUSICA_ESPERA_AUTOPLAY_MS + 1000))
    expect(screen.queryByRole('button', { name: TEXTOS_MUSICA.boton })).toBeNull()
  })

  it('si el navegador bloquea el autoplay (onAutoplayBlocked) muestra «Reproducir música»', async () => {
    montar()
    ir('ir al mapa')
    await apiLista()
    const jugador = JugadorFalso.creados[0]
    jugador.emitir('onReady')
    jugador.emitir('onAutoplayBlocked')
    expect(screen.getByRole('button', { name: 'Reproducir música' })).toBeInTheDocument()
  })

  it('si no empieza a sonar en el tiempo de espera, también muestra el botón', async () => {
    vi.useFakeTimers()
    montar()
    ir('ir al mapa')
    await apiLista()
    JugadorFalso.creados[0].emitir('onReady')
    expect(screen.queryByRole('button', { name: TEXTOS_MUSICA.boton })).toBeNull()
    act(() => void vi.advanceTimersByTime(MUSICA_ESPERA_AUTOPLAY_MS))
    expect(screen.getByRole('button', { name: TEXTOS_MUSICA.boton })).toBeInTheDocument()
  })

  it('el botón inicia la música con un toque, se va y no se vuelve a intentar solo', async () => {
    vi.useFakeTimers()
    montar()
    ir('ir al mapa')
    await apiLista()
    const jugador = JugadorFalso.creados[0]
    jugador.emitir('onReady')
    jugador.emitir('onAutoplayBlocked')
    expect(jugador.playVideo).toHaveBeenCalledTimes(1)
    // Un gesto cualquiera o el paso del tiempo no la inician
    fireEvent.pointerDown(window)
    fireEvent.keyDown(window, { key: 'a' })
    act(() => void vi.advanceTimersByTime(5000))
    expect(jugador.playVideo).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole('button', { name: TEXTOS_MUSICA.boton }))
    expect(jugador.playVideo).toHaveBeenCalledTimes(2)
    expect(screen.queryByRole('button', { name: TEXTOS_MUSICA.boton })).toBeNull()
  })

  it('el crédito dice «Música: <título> · YouTube» y enlaza al video', async () => {
    montar()
    ir('ir al mapa')
    await apiLista()
    const credito = screen.getByText(
      (_, nodo) => nodo?.classList.contains('easteregg__credito') ?? false,
    )
    expect(credito).toHaveTextContent(`Música: ${MUSICA_EASTER_EGG.titulo} · YouTube`)
    const enlace = within(credito).getByRole('link', { name: MUSICA_EASTER_EGG.titulo })
    expect(enlace).toHaveAttribute('href', 'https://www.youtube.com/watch?v=k22qHUma93k')
    expect(enlace).toHaveAttribute('target', '_blank')
    expect(enlace.getAttribute('rel')).toMatch(/noopener/)
  })

  describe('se detiene y se destruye exactamente al cerrarse', () => {
    async function conMusica() {
      vi.useFakeTimers()
      const vista = montar()
      ir('ir al mapa')
      await apiLista()
      const jugador = JugadorFalso.creados[0]
      jugador.emitir('onReady')
      jugador.emitir('onStateChange', 1)
      return { jugador, vista }
    }

    it('a los 10000 ms empieza el fade y se destruye al terminar la transición (a los 9999 sigue sonando)', async () => {
      const { jugador } = await conMusica()
      act(() => void vi.advanceTimersByTime(EASTER_EGG_DURACION_MS - 1))
      expect(jugador.destroy).not.toHaveBeenCalled()
      expect(jugador.setVolume).toHaveBeenCalledTimes(1)
      act(() => void vi.advanceTimersByTime(1))
      act(() => void vi.advanceTimersByTime(ROTURA_TOTAL_MS - 1))
      expect(capa()).toBeInTheDocument()
      expect(jugador.destroy).not.toHaveBeenCalled()
      act(() => void vi.advanceTimersByTime(1))
      expect(capa()).not.toBeInTheDocument()
      expect(jugador.stopVideo).toHaveBeenCalledTimes(1)
      expect(jugador.destroy).toHaveBeenCalledTimes(1)
    })

    it('con Escape: baja el volumen hasta 0 en el fade y destruye al terminar la transición', async () => {
      const { jugador } = await conMusica()
      jugador.setVolume.mockClear()
      fireEvent.keyDown(window, { key: 'Escape' })
      act(() => void vi.advanceTimersByTime(MUSICA_FADE_MS))
      const volumenes = jugador.setVolume.mock.calls.map(([volumen]) => volumen as number)
      expect(volumenes.length).toBeGreaterThanOrEqual(3)
      expect(volumenes[0]).toBeLessThan(40)
      expect(volumenes.at(-1)).toBe(0)
      expect([...volumenes].sort((a, b) => b - a)).toEqual(volumenes)
      expect(jugador.destroy).not.toHaveBeenCalled()
      act(() => void vi.advanceTimersByTime(ROTURA_TOTAL_MS - MUSICA_FADE_MS))
      expect(jugador.stopVideo).toHaveBeenCalledTimes(1)
      expect(jugador.destroy).toHaveBeenCalledTimes(1)
    })

    it('al navegar a otra página', async () => {
      const { jugador } = await conMusica()
      ir('ir a especies')
      expect(capa()).not.toBeInTheDocument()
      expect(jugador.destroy).toHaveBeenCalledTimes(1)
    })

    it('al desmontarse la app', async () => {
      const { jugador, vista } = await conMusica()
      vista.unmount()
      expect(jugador.stopVideo).toHaveBeenCalledTimes(1)
      expect(jugador.destroy).toHaveBeenCalledTimes(1)
    })

    it('no queda ningún temporizador (ni el de espera del autoplay)', async () => {
      vi.useFakeTimers()
      montar()
      ir('ir al mapa')
      await apiLista()
      JugadorFalso.creados[0].emitir('onReady')
      fireEvent.keyDown(window, { key: 'Escape' })
      act(() => void vi.advanceTimersByTime(ROTURA_TOTAL_MS + 1))
      expect(capa()).not.toBeInTheDocument()
      expect(vi.getTimerCount()).toBe(0)
    })

    it('si se cierra antes de que cargue la API, no se crea ningún reproductor después', async () => {
      vi.useFakeTimers()
      montar()
      ir('ir al mapa')
      fireEvent.keyDown(window, { key: 'Escape' })
      await apiLista()
      expect(JugadorFalso.creados).toHaveLength(0)
    })
  })

  describe('con «reducir movimiento»', () => {
    it('no carga YouTube ni reproduce nada solo; ofrece el botón', () => {
      reducirMovimiento()
      montar()
      ir('ir al mapa')
      expect(capa()).toBeInTheDocument()
      expect(document.querySelector(SCRIPT)).toBeNull()
      expect(JugadorFalso.creados).toHaveLength(0)
      expect(screen.getByRole('button', { name: TEXTOS_MUSICA.boton })).toBeInTheDocument()
    })

    it('al pulsar el botón carga la API y reproduce', async () => {
      reducirMovimiento()
      montar()
      ir('ir al mapa')
      fireEvent.click(screen.getByRole('button', { name: TEXTOS_MUSICA.boton }))
      expect(document.querySelectorAll(SCRIPT)).toHaveLength(1)
      await apiLista()
      JugadorFalso.creados[0].emitir('onReady')
      expect(JugadorFalso.creados[0].playVideo).toHaveBeenCalled()
      expect(screen.queryByRole('button', { name: TEXTOS_MUSICA.boton })).toBeNull()
    })
  })

  describe('si el video no se puede reproducir, el easter egg sigue sin música y sin errores', () => {
    it('el video no permite inserción (onError 101/150): sin botón ni crédito, y se destruye', async () => {
      const error = vi.spyOn(console, 'error').mockImplementation(() => {})
      montar()
      ir('ir al mapa')
      await apiLista()
      const jugador = JugadorFalso.creados[0]
      jugador.emitir('onError', 150)
      expect(jugador.destroy).toHaveBeenCalledTimes(1)
      expect(screen.queryByRole('button', { name: TEXTOS_MUSICA.boton })).toBeNull()
      expect(document.querySelector('.easteregg__credito')).toBeNull()
      expect(capa()).toBeInTheDocument()
      expect(screen.getByRole('status')).toBeInTheDocument()
      expect(error).not.toHaveBeenCalled()
    })

    it('el script de YouTube no carga (sin red o bloqueado): sin música, sin errores', async () => {
      const error = vi.spyOn(console, 'error').mockImplementation(() => {})
      montar()
      ir('ir al mapa')
      await act(async () => {
        document.querySelector(SCRIPT)?.dispatchEvent(new Event('error'))
      })
      expect(capa()).toBeInTheDocument()
      expect(JugadorFalso.creados).toHaveLength(0)
      expect(screen.queryByRole('button', { name: TEXTOS_MUSICA.boton })).toBeNull()
      expect(document.querySelector('.easteregg__credito')).toBeNull()
      expect(error).not.toHaveBeenCalled()
    })

    it('después del fallo, Escape sigue cerrando el easter egg', async () => {
      vi.useFakeTimers()
      montar()
      ir('ir al mapa')
      await act(async () => {
        document.querySelector(SCRIPT)?.dispatchEvent(new Event('error'))
      })
      fireEvent.keyDown(window, { key: 'Escape' })
      act(() => void vi.advanceTimersByTime(ROTURA_TOTAL_MS))
      expect(capa()).not.toBeInTheDocument()
    })
  })
})

describe('el easter egg no guarda audio en el repo', () => {
  it('no hay mp3, ogg, wav ni m4a en su módulo ni en los assets del sitio', () => {
    expect(
      Object.keys(import.meta.glob('/src/modulos/easteregg/**/*.{mp3,ogg,wav,m4a,aac,flac}')),
    ).toEqual([])
    expect(Object.keys(import.meta.glob('/src/assets/**/*.{mp3,ogg,wav,m4a,aac,flac}'))).toEqual([])
  })

  it('el código del módulo ya no importa audio ni usa new Audio', async () => {
    const codigo = import.meta.glob('/src/modulos/easteregg/**/*.{ts,tsx}', {
      query: '?raw',
      import: 'default',
      eager: true,
    }) as Record<string, string>
    const usos = Object.entries(codigo)
      .filter(([ruta]) => !ruta.includes('.test.'))
      .filter(([, texto]) => /new Audio\(|\.mp3|el-hombre-olvidado/.test(texto))
    expect(usos).toEqual([])
  })
})
