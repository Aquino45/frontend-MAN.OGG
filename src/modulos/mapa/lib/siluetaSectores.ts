// Silueta de los sectores para el esqueleto de carga: los mismos contornos del mapa ilustrado. Sale
// siempre de los sectores de la API, nunca de una lista escrita a mano. Como en la primera carga
// los sectores todavía no llegaron, el navegador recuerda la última silueta que mostró el mapa.
import {
  CLAVE_SILUETA_MAPA,
  SILUETA_LARGO_MAXIMO_TRAZADO,
  SILUETA_MAXIMO_TRAZADOS,
} from '@/config/constantes'
import { proyectarSectores, type SectorGeografico } from './proyectar'

export interface SiluetaMapa {
  // Medidas del viewBox en que están dibujados los trazados
  ancho: number
  alto: number
  // Un contorno por sector, como el atributo `d` de un <path>
  trazados: string[]
}

// Un contorno solo lleva las órdenes que escribe `proyectarSectores` (M, L, Z) y sus números
const SOLO_CONTORNO = /^[MLZ\d.,-]+$/

export function siluetaDeSectores(sectores: readonly SectorGeografico[]): SiluetaMapa | null {
  if (sectores.length === 0) return null
  const proyeccion = proyectarSectores(sectores)
  return {
    ancho: proyeccion.ancho,
    alto: proyeccion.alto,
    trazados: proyeccion.sectores.map((sector) => sector.trazado),
  }
}

function esMedida(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isFinite(valor) && valor > 0
}

function esTrazado(valor: unknown): valor is string {
  return (
    typeof valor === 'string' &&
    valor.length <= SILUETA_LARGO_MAXIMO_TRAZADO &&
    SOLO_CONTORNO.test(valor)
  )
}

function esSilueta(valor: unknown): valor is SiluetaMapa {
  if (typeof valor !== 'object' || valor === null) return false
  const { ancho, alto, trazados } = valor as Record<string, unknown>
  return (
    esMedida(ancho) &&
    esMedida(alto) &&
    Array.isArray(trazados) &&
    trazados.length > 0 &&
    trazados.length <= SILUETA_MAXIMO_TRAZADOS &&
    trazados.every(esTrazado)
  )
}

// El almacén del navegador, o null si no existe o está bloqueado (modo privado, permisos)
function almacenDelNavegador(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function guardarSilueta(
  silueta: SiluetaMapa,
  almacen: Storage | null = almacenDelNavegador(),
): void {
  try {
    almacen?.setItem(CLAVE_SILUETA_MAPA, JSON.stringify(silueta))
  } catch {
    // Sin almacén la página sigue igual: el esqueleto usa su marco neutro
  }
}

// La última silueta guardada, solo si tiene la forma esperada
export function leerSiluetaGuardada(
  almacen: Storage | null = almacenDelNavegador(),
): SiluetaMapa | null {
  try {
    const guardado: unknown = JSON.parse(almacen?.getItem(CLAVE_SILUETA_MAPA) ?? 'null')
    if (!esSilueta(guardado)) return null
    return { ancho: guardado.ancho, alto: guardado.alto, trazados: guardado.trazados }
  } catch {
    return null
  }
}
