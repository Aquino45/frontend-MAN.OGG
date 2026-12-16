import { afterEach, describe, expect, it } from 'vitest'
import { CLAVE_SESION_ADMIN } from '@/config/placas'
import { borrarSesion, guardarSesion, leerSesion } from './sesion'

const AHORA = Date.parse('2026-12-16T12:00:00Z')
const sesion = { token: 't', expira_en: '2026-12-16T13:00:00Z', usuario: 'admin-de-prueba' }

afterEach(() => sessionStorage.clear())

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
