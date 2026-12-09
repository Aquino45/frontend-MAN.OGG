// La música del easter egg. Los navegadores solo dejan sonar tras un gesto de la persona: se intenta
// de inmediato (el clic que cambió de página suele bastar) y, si lo rechazan, arranca con el primer
// clic, toque o tecla. Al desmontarse se pausa.
import { useEffect } from 'react'

const GESTOS = ['pointerdown', 'keydown'] as const

export function useMusica(
  url: string,
  volumen: number,
  activa: boolean,
  crearAudio: (url: string) => HTMLAudioElement,
) {
  useEffect(() => {
    if (!activa) return
    const audio = crearAudio(url)
    audio.loop = true
    audio.volume = volumen
    let cancelado = false

    const quitarGestos = () => GESTOS.forEach((gesto) => window.removeEventListener(gesto, alGesto))
    function alGesto() {
      quitarGestos()
      void intentar()
    }
    async function intentar() {
      try {
        await audio.play()
      } catch {
        // Sin gesto previo el navegador lo rechaza: se espera al siguiente
        if (!cancelado) GESTOS.forEach((gesto) => window.addEventListener(gesto, alGesto))
      }
    }
    void intentar()

    return () => {
      cancelado = true
      quitarGestos()
      audio.pause()
    }
  }, [url, volumen, activa, crearAudio])
}
