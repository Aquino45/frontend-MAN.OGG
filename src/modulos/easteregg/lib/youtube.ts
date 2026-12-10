// Carga de la IFrame Player API de YouTube: el script se agrega solo cuando se pide (al aparecer el easter egg), una
// sola vez. Si el script falla (sin red, bloqueado), la promesa se rechaza y se puede volver a intentar.
import {
  MUSICA_EASTER_EGG,
  type ReproductorYoutube,
  type opcionesReproductorYoutube,
} from '@/config/musicaEasterEgg'

export interface ApiYoutube {
  Player: new (
    destino: HTMLElement,
    opciones: ReturnType<typeof opcionesReproductorYoutube>,
  ) => ReproductorYoutube
  PlayerState: {
    UNSTARTED: number
    ENDED: number
    PLAYING: number
    PAUSED: number
    BUFFERING: number
    CUED: number
  }
}

declare global {
  interface Window {
    YT?: ApiYoutube
    onYouTubeIframeAPIReady?: () => void
  }
}

let pendiente: Promise<ApiYoutube> | null = null

// Para los tests: olvida una carga en curso
export function reiniciarCargaYoutube() {
  pendiente = null
}

export function cargarApiYoutube(): Promise<ApiYoutube> {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (pendiente) return pendiente
  pendiente = new Promise<ApiYoutube>((resolver, rechazar) => {
    const avisoAnterior = window.onYouTubeIframeAPIReady
    const script = document.createElement('script')
    script.src = MUSICA_EASTER_EGG.urlApi
    script.async = true
    window.onYouTubeIframeAPIReady = () => {
      avisoAnterior?.()
      if (window.YT?.Player) resolver(window.YT)
      else rechazar(new Error('La API de YouTube no quedó disponible'))
    }
    script.onerror = () => {
      script.remove()
      pendiente = null
      window.onYouTubeIframeAPIReady = avisoAnterior
      rechazar(new Error('No se pudo cargar la API de YouTube'))
    }
    document.head.appendChild(script)
  })
  return pendiente
}
