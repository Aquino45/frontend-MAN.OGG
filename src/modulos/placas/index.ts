import { lazy } from 'react'
import { PLACAS_ACTIVAS } from '@/config/entorno'

// Generador de placas (administración): null en el sitio público, que así no tiene la ruta. El build
// igual emite su chunk, pero ningún visitante lo descarga.
export const VistaPlacas = PLACAS_ACTIVAS
  ? lazy(() => import('./vistas/VistaPlacas').then((m) => ({ default: m.VistaPlacas })))
  : null
