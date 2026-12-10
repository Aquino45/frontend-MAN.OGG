// La música del easter egg: el video de YouTube (youtube-nocookie) en un contenedor oculto, más el crédito y, si el
// navegador bloquea el audio, el botón «Reproducir música». Vive dentro de la capa del easter egg: al cerrarse ella
// (10 s, Escape, navegar o desmontar) el reproductor se detiene y se destruye. Si algo falla, el easter egg sigue sin música.
import { useEffect, useRef, useState } from 'react'
import { EASTER_EGG } from '@/config/easteregg'
import {
  MUSICA_EASTER_EGG,
  MUSICA_ESPERA_AUTOPLAY_MS,
  TEXTOS_MUSICA,
  opcionesReproductorYoutube,
  type ReproductorYoutube,
} from '@/config/musicaEasterEgg'
import { MUSICA_FADE_PASOS } from '@/config/transicionEasterEgg'
import { cargarApiYoutube } from '../lib/youtube'

type Estado = 'cargando' | 'sonando' | 'bloqueada' | 'sin-musica'

interface PropsMusicaYoutube {
  // Con «reducir movimiento» no se reproduce nada solo: se espera al botón
  manual: boolean
  // Si el easter egg ya se está despidiendo: el volumen baja a 0 en estos ms (null mientras se muestra)
  fadeMs: number | null
}

export function MusicaYoutube({ manual, fadeMs }: PropsMusicaYoutube) {
  const refVideo = useRef<HTMLDivElement>(null)
  const refReproductor = useRef<ReproductorYoutube | null>(null)
  // Si ya se está despidiendo, una API que llega tarde no crea el reproductor
  const despidiendo = useRef(false)
  useEffect(() => {
    despidiendo.current = fadeMs !== null
  }, [fadeMs])
  const [estado, setEstado] = useState<Estado>(manual ? 'bloqueada' : 'cargando')
  // Si ya se pidió cargar YouTube (al aparecer, o con el botón si es manual)
  const [pedida, setPedida] = useState(!manual)

  useEffect(() => {
    if (!pedida) return
    let cancelado = false
    let temporizador: ReturnType<typeof setTimeout> | undefined
    let reproductor: ReproductorYoutube | null = null
    const destino = document.createElement('div')
    refVideo.current?.appendChild(destino)

    const destruir = () => {
      clearTimeout(temporizador)
      const actual = reproductor
      reproductor = null
      refReproductor.current = null
      try {
        actual?.stopVideo()
        actual?.destroy()
      } catch {
        // El reproductor ya no existe: no hay nada más que soltar
      }
    }

    cargarApiYoutube()
      .then((api) => {
        if (cancelado || despidiendo.current) return
        reproductor = new api.Player(
          destino,
          opcionesReproductorYoutube(window.location.origin, {
            onReady: ({ target }) => {
              target.getIframe().tabIndex = -1
              target.setVolume(Math.round(EASTER_EGG.volumen * 100))
              target.playVideo()
              // Si no empieza a sonar, el navegador bloqueó el audio: se ofrece el botón (una sola vez)
              temporizador = setTimeout(
                () => setEstado((actual) => (actual === 'sonando' ? actual : 'bloqueada')),
                MUSICA_ESPERA_AUTOPLAY_MS,
              )
            },
            onStateChange: ({ data }) => {
              if (data === api.PlayerState.PLAYING) {
                clearTimeout(temporizador)
                setEstado('sonando')
              }
            },
            onAutoplayBlocked: () => {
              clearTimeout(temporizador)
              setEstado('bloqueada')
            },
            onError: () => {
              // Sin inserción o video no disponible: sigue el easter egg sin música
              destruir()
              setEstado('sin-musica')
            },
          }),
        )
        refReproductor.current = reproductor
      })
      .catch(() => {
        if (!cancelado) setEstado('sin-musica')
      })

    return () => {
      cancelado = true
      destruir()
      destino.remove()
    }
  }, [pedida])

  // Al despedirse, el volumen baja por escalones hasta 0 (el reproductor se destruye al desmontarse la capa)
  useEffect(() => {
    if (fadeMs === null) return
    let paso = 0
    const volumenInicial = Math.round(EASTER_EGG.volumen * 100)
    const intervalo = setInterval(() => {
      paso += 1
      try {
        refReproductor.current?.setVolume(
          Math.round(volumenInicial * (1 - paso / MUSICA_FADE_PASOS)),
        )
      } catch {
        // El reproductor ya no existe
      }
      if (paso >= MUSICA_FADE_PASOS) clearInterval(intervalo)
    }, fadeMs / MUSICA_FADE_PASOS)
    return () => clearInterval(intervalo)
  }, [fadeMs])

  // El botón es un gesto de la persona: inicia la música y no se vuelve a intentar solo
  const alPulsar = () => {
    setEstado('cargando')
    if (refReproductor.current) refReproductor.current.playVideo()
    else setPedida(true)
  }

  return (
    <>
      <div ref={refVideo} className="easteregg__musica-video" aria-hidden="true" />
      {estado !== 'sin-musica' && (
        <div className="easteregg__musica">
          {estado === 'bloqueada' && (
            <button type="button" className="easteregg__boton-musica" onClick={alPulsar}>
              {TEXTOS_MUSICA.boton}
            </button>
          )}
          <p className="easteregg__credito">
            {TEXTOS_MUSICA.prefijoCredito}
            <a href={MUSICA_EASTER_EGG.enlace} target="_blank" rel="noopener noreferrer">
              {MUSICA_EASTER_EGG.titulo}
            </a>
            {TEXTOS_MUSICA.sufijoCredito}
          </p>
        </div>
      )}
    </>
  )
}
