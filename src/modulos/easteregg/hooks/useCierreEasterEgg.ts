// Cierra el easter egg a los EASTER_EGG_DURACION_MS exactos (un temporizador propio, sin mirar el GIF) o antes,
// con la tecla de cerrar. Al cerrarse o desmontarse, el temporizador y el oyente se limpian.
import { useEffect } from 'react'
import { EASTER_EGG_TECLA_CERRAR } from '@/config/easteregg'

export function useCierreEasterEgg(activo: boolean, duracionMs: number, alCerrar: () => void) {
  useEffect(() => {
    if (!activo) return
    const temporizador = setTimeout(alCerrar, duracionMs)
    const alTeclear = (evento: KeyboardEvent) => {
      if (evento.key === EASTER_EGG_TECLA_CERRAR) alCerrar()
    }
    window.addEventListener('keydown', alTeclear)
    return () => {
      clearTimeout(temporizador)
      window.removeEventListener('keydown', alTeclear)
    }
  }, [activo, duracionMs, alCerrar])
}
