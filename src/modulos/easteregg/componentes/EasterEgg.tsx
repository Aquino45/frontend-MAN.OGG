// El easter egg del árbol pixelado: lo activa el cambio de página (con el azar inyectado) y, si sale,
// muestra el árbol centrado con su música durante EASTER_EGG_DURACION_MS y se cierra solo; la música (YouTube) vive dentro de la capa. Va dentro del router.
import '../estilos.css'
import { EASTER_EGG_DURACION_MS, PROBABILIDAD_EASTER_EGG } from '@/config/easteregg'
import { useCierreEasterEgg } from '../hooks/useCierreEasterEgg'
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
  useCierreEasterEgg(salio, EASTER_EGG_DURACION_MS, cerrar)
  return salio ? <PantallaArbolPixelado /> : null
}
