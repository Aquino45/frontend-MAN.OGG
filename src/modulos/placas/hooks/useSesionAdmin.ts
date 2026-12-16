// Entrar, salir y cierre automático de la sesión de administración.
import { useCallback, useEffect, useState } from 'react'
import { iniciarSesionAdmin, obtenerSesionAdmin, type Credenciales } from '@/api/clienteAdmin'
import { borrarSesion, estaVigente, guardarSesion, leerSesion } from '../lib/sesion'

export type MotivoDeCierre = 'vencida' | 'rechazada'

export function useSesionAdmin() {
  const [sesion, setSesion] = useState(() => leerSesion())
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

  const entrar = useCallback(async (credenciales: Credenciales) => {
    const nueva = await iniciarSesionAdmin(credenciales)
    guardarSesion(nueva)
    setMotivo(null)
    setSesion(nueva)
  }, [])

  return { sesion, motivo, entrar, cerrar }
}
