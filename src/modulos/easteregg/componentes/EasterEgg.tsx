// El easter egg del árbol pixelado: lo activa el cambio de página (con el azar inyectado) y, si sale,
// muestra el árbol a pantalla completa con su música. Va dentro del router.
import '../estilos.css'
import { EASTER_EGG, PROBABILIDAD_EASTER_EGG } from '@/config/easteregg'
import musica from '@/assets/el-hombre-olvidado.mp3'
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
  const salio = useSorteoAlCambiarDePagina(aleatorio, probabilidad)
  useMusica(musica, EASTER_EGG.volumen, salio, crearAudio)
  return salio ? <PantallaArbolPixelado /> : null
}
