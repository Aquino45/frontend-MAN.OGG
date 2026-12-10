// LA MÚSICA DEL EASTER EGG: el video de YouTube incrustado con la IFrame Player API sobre youtube-nocookie.com. No se
// guarda ningún audio en el repo. El script de YouTube solo se carga cuando aparece el easter egg.

export const MUSICA_EASTER_EGG = {
  videoId: 'k22qHUma93k',
  enlace: 'https://www.youtube.com/watch?v=k22qHUma93k',
  // Título del video según YouTube (API oEmbed); se muestra en el crédito
  titulo: 'Forgotten Man theme - Deltarune Chapter 5',
  proveedor: 'YouTube',
  host: 'https://www.youtube-nocookie.com',
  urlApi: 'https://www.youtube.com/iframe_api',
} as const

// Segundo del video donde empieza la parte que suena (0 = desde el principio)
export const MUSICA_INICIO_S = 0

// Si pasado este tiempo desde que el reproductor está listo no suena, se supone que el navegador bloqueó el audio
export const MUSICA_ESPERA_AUTOPLAY_MS = 2000

export const TEXTOS_MUSICA = {
  boton: 'Reproducir música',
  prefijoCredito: 'Música: ',
  sufijoCredito: ' · YouTube',
} as const

// Lo que se usa del reproductor de YouTube (YT.Player)
export interface ReproductorYoutube {
  playVideo: () => void
  stopVideo: () => void
  destroy: () => void
  setVolume: (volumen: number) => void
  getIframe: () => HTMLIFrameElement
}

export interface EventosReproductorYoutube {
  onReady?: (evento: { target: ReproductorYoutube }) => void
  onStateChange?: (evento: { target: ReproductorYoutube; data: number }) => void
  onAutoplayBlocked?: (evento: { target: ReproductorYoutube }) => void
  onError?: (evento: { target: ReproductorYoutube; data: number }) => void
}

// Lo que se le pasa a `new YT.Player(...)`
export function opcionesReproductorYoutube(origin: string, events: EventosReproductorYoutube = {}) {
  return {
    host: MUSICA_EASTER_EGG.host,
    videoId: MUSICA_EASTER_EGG.videoId,
    playerVars: {
      start: MUSICA_INICIO_S,
      controls: 0,
      rel: 0,
      playsinline: 1,
      modestbranding: 1,
      autoplay: 1,
      enablejsapi: 1,
      origin,
    },
    events,
  }
}
