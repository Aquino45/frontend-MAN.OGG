// La salida del easter egg: cuando se pide cerrar (a los 10 s o con Escape) no desaparece en seco; empieza un
// crossfade y al terminarlo se llama a `alTerminar`. Si la capa deja de estar activa (navegar, desmontar),
// la salida se descarta y el temporizador se limpia.
import { useCallback, useEffect, useState } from 'react'
import { usePideMenosMovimiento } from '@/compartido/usePideMenosMovimiento'
import { CROSSFADE_MS, FUNDIDO_REDUCIDO_MS } from '@/config/transicionEasterEgg'

export function useSalidaEasterEgg(activo: boolean, alTerminar: () => void) {
  const duracionMs = usePideMenosMovimiento() ? FUNDIDO_REDUCIDO_MS : CROSSFADE_MS
  const [saliendo, setSaliendo] = useState(false)
  // Al dejar de estar activa (navegar, cerrar) se descarta sin más
  if (!activo && saliendo) setSaliendo(false)

  // Pedir la salida dos veces no la reinicia ni la alarga
  const iniciar = useCallback(() => setSaliendo(true), [])

  useEffect(() => {
    if (!saliendo) return
    const temporizador = setTimeout(alTerminar, duracionMs)
    return () => clearTimeout(temporizador)
  }, [saliendo, duracionMs, alTerminar])

  // null mientras se muestra; al salir, cuánto dura el crossfade
  return { salidaMs: saliendo ? duracionMs : null, iniciar }
}
