import { lazy } from 'react'

// La página de Colaboradores va en su propio chunk
export const VistaColaboradores = lazy(() =>
  import('./vistas/VistaColaboradores').then((modulo) => ({ default: modulo.VistaColaboradores })),
)
