// Rutas de administración del contrato: sesión y listado de árboles para las placas.
import { obtenerEntorno, type Entorno } from '@/config/entorno'
import { ErrorApi, ErrorFormato, ErrorNoEncontrado, type OpcionesPeticion } from './cliente'
import { esArbolesParaPlacas, esSesionDeAdmin, esTokenDeAdmin } from './formato'
import type { components } from './schema'

export type Credenciales = components['schemas']['Credenciales']
export type TokenDeAdmin = components['schemas']['TokenDeAdmin']
export type SesionDeAdmin = components['schemas']['SesionDeAdmin']
export type ArbolParaPlaca = components['schemas']['ArbolParaPlaca']
export type ArbolesParaPlacas = components['schemas']['ArbolesParaPlacas']

const RUTA_SESION = '/admin/sesion'
const PLANTILLA_RUTA_ARBOLES_PARA_PLACAS = (sectorId: number) =>
  `/admin/sectores/${sectorId}/arboles`

const ESTADO_OK = 200
const ESTADO_NO_ENCONTRADO = 404

const autorizacion = (token: string) => ({ Authorization: `Bearer ${token}` })

async function pedirAdmin<Respuesta>(
  ruta: string,
  peticion: RequestInit,
  entorno: Entorno,
  cumpleElFormato: (cuerpo: unknown) => boolean,
): Promise<Respuesta> {
  const respuesta = await fetch(`${entorno.urlApi}${ruta}`, peticion)
  if (respuesta.status === ESTADO_NO_ENCONTRADO) throw new ErrorNoEncontrado(ruta)
  if (respuesta.status !== ESTADO_OK) throw new ErrorApi(ruta, respuesta.status)
  const cuerpo: unknown = await respuesta.json()
  if (!cumpleElFormato(cuerpo)) throw new ErrorFormato(ruta)
  return cuerpo as Respuesta
}

export async function iniciarSesionAdmin(
  credenciales: Credenciales,
  opciones: OpcionesPeticion = {},
): Promise<TokenDeAdmin> {
  const entorno = opciones.entorno ?? obtenerEntorno()
  if (entorno.usarMocks) {
    const { tokenDeAdminMock } = await import('@/mocks')
    return tokenDeAdminMock()
  }
  return pedirAdmin<TokenDeAdmin>(
    RUTA_SESION,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credenciales),
      signal: opciones.signal,
    },
    entorno,
    esTokenDeAdmin,
  )
}

export async function obtenerSesionAdmin(
  token: string,
  opciones: OpcionesPeticion = {},
): Promise<SesionDeAdmin> {
  const entorno = opciones.entorno ?? obtenerEntorno()
  if (entorno.usarMocks) {
    const { sesionDeAdminMock } = await import('@/mocks')
    return sesionDeAdminMock
  }
  return pedirAdmin<SesionDeAdmin>(
    RUTA_SESION,
    { headers: autorizacion(token), signal: opciones.signal },
    entorno,
    esSesionDeAdmin,
  )
}

export async function obtenerArbolesParaPlacas(
  sectorId: number,
  token: string,
  opciones: OpcionesPeticion = {},
): Promise<ArbolesParaPlacas> {
  const entorno = opciones.entorno ?? obtenerEntorno()
  if (entorno.usarMocks) {
    const { arbolesParaPlacasMock } = await import('@/mocks')
    return sectorId === arbolesParaPlacasMock.sector
      ? arbolesParaPlacasMock
      : { sector: sectorId, arboles: [] }
  }
  return pedirAdmin<ArbolesParaPlacas>(
    PLANTILLA_RUTA_ARBOLES_PARA_PLACAS(sectorId),
    { headers: autorizacion(token), signal: opciones.signal },
    entorno,
    esArbolesParaPlacas,
  )
}
