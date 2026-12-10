import { lazy } from 'react'

// La página de Colaboradores va en su propio chunk
export const VistaColaboradores = lazy(() =>
  import('./vistas/VistaColaboradores').then((modulo) => ({ default: modulo.VistaColaboradores })),
)

// Los logos institucionales por niveles: los usan la página y la franja del final de Inicio
export { LogosInstitucionales } from './componentes/LogosInstitucionales'
