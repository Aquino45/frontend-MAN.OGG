// La sesión de administración en sessionStorage: dura lo que la pestaña. Nunca en localStorage.
import type { TokenDeAdmin } from '@/api/clienteAdmin'
import { CLAVE_SESION_ADMIN, PARAMETROS_SESION_EN_ENLACE } from '@/config/placas'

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

// La barra de direcciones no debe conservar el token: se quita antes de seguir
function quitarFragmentoDeLaUrl() {
  const { pathname, search } = window.location
  window.history.replaceState(window.history.state, '', pathname + search)
}

// El panel manda la sesión en el fragmento de la URL (`#token=…&expira_en=…&usuario=…`). Si está,
// se guarda en sessionStorage y se borra de la barra; si no trae una sesión que valga, no se guarda.
export function tomarSesionDelEnlace(ahora = Date.now()): TokenDeAdmin | null {
  const parametros = new URLSearchParams(window.location.hash.slice(1))
  if (!parametros.has(PARAMETROS_SESION_EN_ENLACE.token)) return null
  quitarFragmentoDeLaUrl()
  const token = parametros.get(PARAMETROS_SESION_EN_ENLACE.token)
  const expira_en = parametros.get(PARAMETROS_SESION_EN_ENLACE.vence)
  const usuario = parametros.get(PARAMETROS_SESION_EN_ENLACE.usuario)
  if (!token || !expira_en || !usuario) return null
  const sesion = { token, expira_en, usuario }
  if (!estaVigente(sesion, ahora)) return null
  guardarSesion(sesion)
  return sesion
}
