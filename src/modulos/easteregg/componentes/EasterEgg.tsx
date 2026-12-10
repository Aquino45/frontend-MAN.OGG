// El easter egg del árbol pixelado: lo activa el cambio de página (con el azar inyectado) y, si sale,
// muestra el árbol centrado con su música durante EASTER_EGG_DURACION_MS y se despide con una transición y se cierra solo; la música (YouTube) vive dentro de la capa. Va dentro del router.
import '../estilos.css'
import { EASTER_EGG_DURACION_MS, PROBABILIDAD_EASTER_EGG } from '@/config/easteregg'
import { useCierreEasterEgg } from '../hooks/useCierreEasterEgg'
import { useSalidaEasterEgg } from '../hooks/useSalidaEasterEgg'
import { useSorteoAlCambiarDePagina } from '../hooks/useSorteoAlCambiarDePagina'
import { PantallaArbolPixelado } from './PantallaArbolPixelado'

interface PropsEasterEgg {
  // Fuente de azar en [0, 1); se inyecta en los tests
  aleatorio?: () => number
  probabilidad?: number
}

const AZAR_REAL = () => Math.random()

export function EasterEgg({
  aleatorio = AZAR_REAL,
  probabilidad = PROBABILIDAD_EASTER_EGG,
}: PropsEasterEgg) {
  const { salio, cerrar } = useSorteoAlCambiarDePagina(aleatorio, probabilidad)
  // A los 10 s o con Escape no se cierra en seco: empieza la salida y, al terminarla, se cierra
  const { salida, iniciar } = useSalidaEasterEgg(salio, cerrar)
  useCierreEasterEgg(salio, EASTER_EGG_DURACION_MS, iniciar)
  return salio ? <PantallaArbolPixelado salida={salida} aleatorio={aleatorio} /> : null
}
