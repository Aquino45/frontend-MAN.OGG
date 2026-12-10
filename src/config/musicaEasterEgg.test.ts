import { describe, expect, it } from 'vitest'
import {
  MUSICA_EASTER_EGG,
  MUSICA_ESPERA_AUTOPLAY_MS,
  MUSICA_INICIO_S,
  TEXTOS_MUSICA,
  opcionesReproductorYoutube,
} from './musicaEasterEgg'

describe('música del easter egg (YouTube)', () => {
  it('es el video oficial k22qHUma93k, con su enlace, su título y el proveedor', () => {
    expect(MUSICA_EASTER_EGG.videoId).toBe('k22qHUma93k')
    expect(MUSICA_EASTER_EGG.enlace).toBe('https://www.youtube.com/watch?v=k22qHUma93k')
    expect(MUSICA_EASTER_EGG.titulo.trim()).not.toBe('')
    expect(MUSICA_EASTER_EGG.proveedor).toBe('YouTube')
  })

  it('usa el dominio youtube-nocookie.com y la IFrame Player API', () => {
    expect(MUSICA_EASTER_EGG.host).toBe('https://www.youtube-nocookie.com')
    expect(MUSICA_EASTER_EGG.urlApi).toBe('https://www.youtube.com/iframe_api')
  })

  it('el segundo de inicio es una constante con nombre y por defecto 0', () => {
    expect(MUSICA_INICIO_S).toBe(0)
  })

  it('los parámetros del reproductor: start, controls=0, rel=0, playsinline=1, modestbranding=1', () => {
    expect(opcionesReproductorYoutube('https://sitio.example')).toMatchObject({
      host: 'https://www.youtube-nocookie.com',
      videoId: 'k22qHUma93k',
      playerVars: {
        start: MUSICA_INICIO_S,
        controls: 0,
        rel: 0,
        playsinline: 1,
        modestbranding: 1,
        autoplay: 1,
        enablejsapi: 1,
        origin: 'https://sitio.example',
      },
    })
  })

  it('el botón y el crédito salen de constantes', () => {
    expect(TEXTOS_MUSICA.boton).toBe('Reproducir música')
    expect(TEXTOS_MUSICA.prefijoCredito).toBe('Música: ')
    expect(TEXTOS_MUSICA.sufijoCredito).toBe(' · YouTube')
    expect(MUSICA_ESPERA_AUTOPLAY_MS).toBeGreaterThan(0)
  })
})
