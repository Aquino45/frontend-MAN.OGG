// Pide los conteos de /conteos (con la caché compartida) y expone su estado, con reintento: una fila por
// sector y especie con vivos, sin ubicar, muertos y en revisión. Reintentar solo vuelve a pedir los conteos.
import { useCallback, useEffect, useState } from 'react'
import type { ConteoFila } from '@/api/cliente'
import { alInvalidarCacheCampus, cargarConteos, invalidarCacheCampus } from './cacheCampus'

export type EstadoConteosDelCampus =
  | { estado: 'cargando' }
  | { estado: 'listo'; filas: ConteoFila[] }
  | { estado: 'error'; error: Error }

type Resultado =
  | { intento: number; estado: 'listo'; filas: ConteoFila[] }
  | { intento: number; estado: 'error'; error: Error }

export function useConteosDelCampus(): EstadoConteosDelCampus & { reintentar: () => void } {
  const [resultado, setResultado] = useState<Resultado | null>(null)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let vigente = true
    cargarConteos()
      .then((filas) => {
        if (vigente) setResultado({ intento, estado: 'listo', filas })
      })
      .catch((error: unknown) => {
        if (!vigente) return
        setResultado({
          intento,
          estado: 'error',
          error: error instanceof Error ? error : new Error(String(error)),
        })
      })
    return () => {
      vigente = false
    }
  }, [intento])

  // Cualquier invalidación de los conteos (el «Reintentar» de otra parte del sitio) hace que vuelva a pedir.
  useEffect(
    () => alInvalidarCacheCampus('conteos', () => setIntento((anterior) => anterior + 1)),
    [],
  )

  const reintentar = useCallback(() => invalidarCacheCampus(['conteos']), [])

  if (resultado === null || resultado.intento !== intento) return { estado: 'cargando', reintentar }
  return { ...resultado, reintentar }
}
