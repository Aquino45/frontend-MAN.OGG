// El easter egg del árbol pixelado: lo activa el cambio de página (con el azar inyectado) y, si sale,
// muestra el árbol centrado con su música durante EASTER_EGG_DURACION_MS y se cierra solo. Va dentro del router.
import '../estilos.css'
import { EASTER_EGG, EASTER_EGG_DURACION_MS, PROBABILIDAD_EASTER_EGG } from '@/config/easteregg'
import musica from '@/assets/el-hombre-olvidado.mp3'
import { useCierreEasterEgg } from '../hooks/useCierreEasterEgg'
import { useMusica } from '../hooks/useMusica'
import { useSorteoAlCambiarDePagina } from '../hooks/useSorteoAlCambiarDePagina'
import { PantallaArbolPixelado } from './PantallaArbolPixelado'

interface PropsEasterEgg {
  // Fuente de azar en [0, 1); se inyecta en los tests
  aleatorio?: () => number
  probabilidad?: number
  // Cómo se crea el audio; se inyecta en los tests (jsdom no reproduce)
  crearAudio?: (url: string) => HTMLAudioElement
}

const AZAR_REAL = () => Math.random()
const AUDIO_REAL = (url: string) => new Audio(url)

export function EasterEgg({
  aleatorio = AZAR_REAL,
  probabilidad = PROBABILIDAD_EASTER_EGG,
  crearAudio = AUDIO_REAL,
}: PropsEasterEgg) {
  const { salio, cerrar } = useSorteoAlCambiarDePagina(aleatorio, probabilidad)
  useCierreEasterEgg(salio, EASTER_EGG_DURACION_MS, cerrar)
  useMusica(musica, EASTER_EGG.volumen, salio, crearAudio)
  return salio ? <PantallaArbolPixelado /> : null
}
