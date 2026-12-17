// La sesión que entrega el panel: tomarla del enlace, salir y cierre automático al vencer.
import { useCallback, useEffect, useState } from 'react'
import { obtenerSesionAdmin } from '@/api/clienteAdmin'
import { borrarSesion, estaVigente, leerSesion, tomarSesionDelEnlace } from '../lib/sesion'

export type MotivoDeCierre = 'vencida' | 'rechazada'

export function useSesionAdmin() {
  // Idempotente: si el modo estricto repite la lectura, la sesión ya quedó guardada
  const [sesion, setSesion] = useState(() => tomarSesionDelEnlace() ?? leerSesion())
  const [motivo, setMotivo] = useState<MotivoDeCierre | null>(null)
  // La que venía guardada se confirma con el back: pudo cambiar la clave o el acceso
  const [restaurada] = useState(sesion)

  const cerrar = useCallback((porque: MotivoDeCierre | null = null) => {
    borrarSesion()
    setSesion(null)
    setMotivo(porque)
  }, [])

  useEffect(() => {
    if (!sesion) return
    const reloj = setTimeout(() => cerrar('vencida'), Date.parse(sesion.expira_en) - Date.now())
    // Con el equipo suspendido el temporizador se atrasa: al volver se comprueba otra vez
    const revisar = () => {
      if (!estaVigente(sesion)) cerrar('vencida')
    }
    document.addEventListener('visibilitychange', revisar)
    return () => {
      clearTimeout(reloj)
      document.removeEventListener('visibilitychange', revisar)
    }
  }, [sesion, cerrar])

  useEffect(() => {
    if (!restaurada) return
    const controlador = new AbortController()
    obtenerSesionAdmin(restaurada.token, { signal: controlador.signal })
      .then(({ es_admin }) => {
        if (!es_admin && !controlador.signal.aborted) cerrar('rechazada')
      })
      // Sin respuesta no se decide nada: el listado dirá si la sesión sirve
      .catch(() => {})
    return () => controlador.abort()
  }, [restaurada, cerrar])

  return { sesion, motivo, cerrar }
}
