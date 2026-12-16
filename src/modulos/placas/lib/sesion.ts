// La sesión de administración en sessionStorage: dura lo que la pestaña. Nunca en localStorage.
import type { TokenDeAdmin } from '@/api/clienteAdmin'
import { CLAVE_SESION_ADMIN } from '@/config/placas'

export const estaVigente = (sesion: TokenDeAdmin, ahora = Date.now()) =>
  Date.parse(sesion.expira_en) > ahora

// Sin almacenamiento (bloqueado por el navegador) la sesión vive solo en memoria
export function guardarSesion(sesion: TokenDeAdmin) {
  try {
    sessionStorage.setItem(CLAVE_SESION_ADMIN, JSON.stringify(sesion))
  } catch {
    return
  }
}

export function borrarSesion() {
  try {
    sessionStorage.removeItem(CLAVE_SESION_ADMIN)
  } catch {
    return
  }
}

export function leerSesion(ahora = Date.now()): TokenDeAdmin | null {
  try {
    const guardada = JSON.parse(sessionStorage.getItem(CLAVE_SESION_ADMIN) ?? 'null')
    const completa =
      typeof guardada?.token === 'string' &&
      typeof guardada.expira_en === 'string' &&
      typeof guardada.usuario === 'string'
    if (completa && estaVigente(guardada, ahora)) return guardada
    borrarSesion()
    return null
  } catch {
    return null
  }
}
