// Sortea cada vez que cambia la ruta (pathname). No sortea al cargar la página por primera vez ni
// cuando solo cambia la consulta (?sector=…). Si ya salió, cambiar de página lo cierra (sin otro sorteo); `cerrar`
// lo cierra a mano. Tras cerrarse, un cambio de página posterior puede volver a sortear.
import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { debeAparecer } from '../lib/sorteo'

export function useSorteoAlCambiarDePagina(
  aleatorio: () => number,
  probabilidad: number,
): { salio: boolean; cerrar: () => void } {
  const { pathname } = useLocation()
  const rutaAnterior = useRef(pathname)
  // Sale en una ruta y solo vale en ella: al cambiar de ruta deja de valer sin más (se limpia al renderizar)
  const [visibleEn, setVisibleEn] = useState<string | null>(null)
  if (visibleEn !== null && visibleEn !== pathname) setVisibleEn(null)
  const salio = visibleEn === pathname

  // El azar puede cambiar de identidad en cada render; no debe disparar otro sorteo
  const azarActual = useRef(aleatorio)
  const estabaVisible = useRef(false)
  useEffect(() => {
    azarActual.current = aleatorio
  })

  useEffect(() => {
    if (pathname === rutaAnterior.current) return
    rutaAnterior.current = pathname
    // Si estaba a la vista, esta navegación solo lo cerró: no hay otro sorteo
    if (estabaVisible.current) return
    if (debeAparecer(azarActual.current, probabilidad)) setVisibleEn(pathname)
  }, [pathname, probabilidad])

  // Va después del sorteo: éste lee el valor del render anterior
  useEffect(() => {
    estabaVisible.current = salio
  })

  const cerrar = useCallback(() => setVisibleEn(null), [])
  return { salio, cerrar }
}
