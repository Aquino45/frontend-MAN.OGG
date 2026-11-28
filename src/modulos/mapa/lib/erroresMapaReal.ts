// Fallas de carga del mapa de calles o satelital: qué tipo de falla es y cuánto esperar antes de
// volver a pedir. Del error solo se mira el estado HTTP: su mensaje y su dirección pueden llevar
// la clave del servicio, así que nunca se muestran ni se registran.
import {
  SATELITE_ESPERA_REINTENTO_MS,
  SATELITE_ESTADOS_CLAVE_RECHAZADA,
  SATELITE_FUENTE_IMAGEN,
} from '@/config/satelite'

// rechazada: el servicio no acepta la clave y volver a pedir no lo arregla · pasajera: red caída,
// servidor ocupado o respuesta rota; se puede volver a pedir
export type FalloDeTesela = 'rechazada' | 'pasajera'

export function clasificarFalloDeTesela(error: unknown): FalloDeTesela {
  const estado =
    typeof error === 'object' && error !== null ? (error as { status?: unknown }).status : undefined
  return typeof estado === 'number' && SATELITE_ESTADOS_CLAVE_RECHAZADA.includes(estado)
    ? 'rechazada'
    : 'pasajera'
}

// Espera antes del reintento número `reintentosHechos` + 1: cada uno espera el doble que el anterior
export function esperaDeReintentoMs(reintentosHechos: number): number {
  return SATELITE_ESPERA_REINTENTO_MS * 2 ** reintentosHechos
}

// Dice si un evento del mapa (de datos o de error) habla de una tesela de la imagen de fondo
export function esDeTeselaBase(evento: unknown): boolean {
  if (typeof evento !== 'object' || evento === null) return false
  const { tile, sourceId } = evento as { tile?: unknown; sourceId?: unknown }
  return tile !== undefined && sourceId === SATELITE_FUENTE_IMAGEN
}
