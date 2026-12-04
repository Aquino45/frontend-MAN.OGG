// La página de Especies se llamaba «Árboles» (/arboles): los enlaces viejos llegan aquí y siguen a
// /especies, con la búsqueda, el sector y el origen que todavía existen.
import { Navigate, useLocation } from 'react-router'
import { RUTAS } from '@/config/constantes'
import { escribirFiltros, leerFiltros } from '../lib/filtros'

export function RedireccionAEspecies() {
  const { search } = useLocation()
  return (
    <Navigate
      to={{ pathname: RUTAS.especies, search: escribirFiltros(leerFiltros(search)) }}
      replace
    />
  )
}
