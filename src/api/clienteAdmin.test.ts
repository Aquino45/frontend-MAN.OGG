import { afterEach, describe, expect, it, vi } from 'vitest'
import { ErrorFormato } from './cliente'
import { iniciarSesionAdmin, obtenerArbolesParaPlacas, obtenerSesionAdmin } from './clienteAdmin'

const entorno = { urlApi: 'http://api.prueba.invalid/v1', usarMocks: false }
const TOKEN = 'token-de-prueba'

function responder(cuerpo: unknown, status = 200) {
  const fetchFalso = vi.fn().mockResolvedValue(new Response(JSON.stringify(cuerpo), { status }))
  vi.stubGlobal('fetch', fetchFalso)
  return fetchFalso
}

afterEach(() => vi.unstubAllGlobals())

describe('cliente de administración', () => {
  it('entra con usuario y clave en el cuerpo de un POST', async () => {
    const credenciales = { usuario: 'admin-de-prueba', clave: 'clave de prueba' }
    const sesion = { token: TOKEN, expira_en: '2026-12-16T12:00:00Z', usuario: 'admin-de-prueba' }
    const fetchFalso = responder(sesion)

    await expect(iniciarSesionAdmin(credenciales, { entorno })).resolves.toEqual(sesion)
    const [url, peticion] = fetchFalso.mock.calls[0]
    expect(url).toBe(`${entorno.urlApi}/admin/sesion`)
    expect(peticion.method).toBe('POST')
    expect(JSON.parse(peticion.body)).toEqual(credenciales)
    expect(peticion.headers).toEqual({ 'Content-Type': 'application/json' })
  })

  it('manda el token en Authorization: Bearer', async () => {
    const fetchFalso = responder({ es_admin: true, usuario: 'admin-de-prueba' })
    await obtenerSesionAdmin(TOKEN, { entorno })
    expect(fetchFalso.mock.calls[0][1].headers).toEqual({ Authorization: `Bearer ${TOKEN}` })

    const listado = responder({ sector: 2, arboles: [] })
    await obtenerArbolesParaPlacas(2, TOKEN, { entorno })
    expect(listado.mock.calls[0][0]).toBe(`${entorno.urlApi}/admin/sectores/2/arboles`)
    expect(listado.mock.calls[0][1].headers).toEqual({ Authorization: `Bearer ${TOKEN}` })
  })

  it.each([401, 403, 429])('un %s llega como error con su estado', async (estado) => {
    responder({ detail: 'no' }, estado)
    await expect(obtenerArbolesParaPlacas(1, TOKEN, { entorno })).rejects.toMatchObject({ estado })
  })

  it('rechaza un 200 sin la forma del contrato', async () => {
    responder({ arboles: [{ codigo: 'S01-A001' }] })
    await expect(obtenerArbolesParaPlacas(1, TOKEN, { entorno })).rejects.toThrow(ErrorFormato)
  })
})
