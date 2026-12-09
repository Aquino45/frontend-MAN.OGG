// Sortea cada vez que cambia la ruta (pathname). No sortea al cargar la página por primera vez ni
// cuando solo cambia la consulta (?sector=…). Una vez que sale, se queda hasta recargar.
import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { debeAparecer } from '../lib/sorteo'

export function useSorteoAlCambiarDePagina(aleatorio: () => number, probabilidad: number): boolean {
  const { pathname } = useLocation()
  const rutaAnterior = useRef(pathname)
  const [salio, setSalio] = useState(false)
  // El azar puede cambiar de identidad en cada render; no debe disparar otro sorteo
  const azarActual = useRef(aleatorio)
  useEffect(() => {
    azarActual.current = aleatorio
  })

  useEffect(() => {
    if (pathname === rutaAnterior.current) return
    rutaAnterior.current = pathname
    if (salio) return
    if (debeAparecer(azarActual.current, probabilidad)) setSalio(true)
  }, [pathname, probabilidad, salio])

  return salio
}
