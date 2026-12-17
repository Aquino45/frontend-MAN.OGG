import { afterEach, describe, expect, it } from 'vitest'
import { CLAVE_SESION_ADMIN } from '@/config/placas'
import { borrarSesion, guardarSesion, leerSesion, tomarSesionDelEnlace } from './sesion'

const AHORA = Date.parse('2026-12-16T12:00:00Z')
const sesion = { token: 't', expira_en: '2026-12-16T13:00:00Z', usuario: 'admin-de-prueba' }

afterEach(() => {
  sessionStorage.clear()
  window.history.replaceState(null, '', '/')
})

describe('sesión guardada', () => {
  it('vive en sessionStorage y nunca en localStorage', () => {
    guardarSesion(sesion)
    expect(leerSesion(AHORA)).toEqual(sesion)
    expect(localStorage.length).toBe(0)
    borrarSesion()
    expect(leerSesion(AHORA)).toBeNull()
  })

  it('una vencida no vale y se borra', () => {
    guardarSesion(sesion)
    expect(leerSesion(Date.parse(sesion.expira_en))).toBeNull()
    expect(sessionStorage.getItem(CLAVE_SESION_ADMIN)).toBeNull()
  })

  it.each(['no es json', '{"token":1}', 'null'])('descarta un valor dañado (%s)', (valor) => {
    sessionStorage.setItem(CLAVE_SESION_ADMIN, valor)
    expect(leerSesion(AHORA)).toBeNull()
  })
})

describe('sesión que manda el panel en la URL', () => {
  const enlace = (parametros: Record<string, string>) =>
    window.history.replaceState(
      { idx: 3 },
      '',
      `/administracion/placas?x=1#${new URLSearchParams(parametros)}`,
    )

  it('la guarda en sessionStorage y deja la URL sin el fragmento', () => {
    enlace({ token: 't', expira_en: sesion.expira_en, usuario: sesion.usuario })
    expect(tomarSesionDelEnlace(AHORA)).toEqual(sesion)
    expect(leerSesion(AHORA)).toEqual(sesion)
    expect(window.location.hash).toBe('')
    expect(window.location.pathname + window.location.search).toBe('/administracion/placas?x=1')
    expect(window.history.state).toEqual({ idx: 3 })
    expect(localStorage.length).toBe(0)
  })

  it('sin fragmento de sesión no toca nada', () => {
    window.history.replaceState(null, '', '/administracion/placas#otra-cosa')
    expect(tomarSesionDelEnlace(AHORA)).toBeNull()
    expect(window.location.hash).toBe('#otra-cosa')
  })

  it.each([
    ['sin usuario', { token: 't', expira_en: sesion.expira_en }],
    ['sin vencimiento', { token: 't', usuario: sesion.usuario }],
    ['con fecha rota', { token: 't', expira_en: 'ayer', usuario: sesion.usuario }],
    ['ya vencida', { token: 't', expira_en: '2026-12-16T11:00:00Z', usuario: sesion.usuario }],
  ])('%s: no guarda nada y limpia la URL', (_caso, parametros) => {
    enlace(parametros)
    expect(tomarSesionDelEnlace(AHORA)).toBeNull()
    expect(sessionStorage.length).toBe(0)
    expect(window.location.hash).toBe('')
  })
})
