// Pide el listado de administración de un sector; un 401 o 403 avisa que la sesión ya no sirve.
import { useCallback, useEffect, useState } from 'react'
import { ErrorApi } from '@/api/cliente'
import { obtenerArbolesParaPlacas, type ArbolParaPlaca } from '@/api/clienteAdmin'

const ESTADOS_SIN_ACCESO = [401, 403]

export type EstadoArbolesParaPlacas =
  { estado: 'cargando' } | { estado: 'error' } | { estado: 'listo'; arboles: ArbolParaPlaca[] }

export function useArbolesParaPlacas(
  sectorId: number | null,
  token: string,
  alPerderSesion: () => void,
): EstadoArbolesParaPlacas & { reintentar: () => void } {
  const [resultado, setResultado] = useState<
    (EstadoArbolesParaPlacas & { sectorId: number; intento: number }) | null
  >(null)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    if (sectorId === null) return
    const controlador = new AbortController()
    obtenerArbolesParaPlacas(sectorId, token, { signal: controlador.signal })
      .then(({ arboles }) => setResultado({ sectorId, intento, estado: 'listo', arboles }))
      .catch((error: unknown) => {
        if (controlador.signal.aborted) return
        if (error instanceof ErrorApi && ESTADOS_SIN_ACCESO.includes(error.estado)) {
          alPerderSesion()
          return
        }
        setResultado({ sectorId, intento, estado: 'error' })
      })
    return () => controlador.abort()
  }, [sectorId, token, intento, alPerderSesion])

  const reintentar = useCallback(() => setIntento((anterior) => anterior + 1), [])

  if (resultado === null || resultado.sectorId !== sectorId || resultado.intento !== intento) {
    return { estado: 'cargando', reintentar }
  }
  return { ...resultado, reintentar }
}
