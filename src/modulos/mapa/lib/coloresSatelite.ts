// Colores de las capas de los sectores en Calles y Satélite. MapLibre no entiende `var(--token)`, así que se leen
// los valores ya resueltos de los tokens en el momento de dibujar (y al cambiar el tema).
import { SECTOR_COLORES_CANTIDAD } from '@/config/constantes'
import { nombreTokenColorDeSector } from './colorSector'

export interface ColoresSatelite {
  // Borde oscuro que separa el color del sector de la foto o de las calles
  contorno: string
  // Paleta de los sectores, por posición (la que da `indiceColorDeSector`)
  sectores: string[]
}

const TOKEN_CONTORNO = '--punto-borde'

type LectorDeToken = (nombre: string) => string

export function leerColoresSatelite(leer: LectorDeToken): ColoresSatelite {
  return {
    contorno: leer(TOKEN_CONTORNO).trim(),
    sectores: Array.from({ length: SECTOR_COLORES_CANTIDAD }, (_, indice) =>
      leer(nombreTokenColorDeSector(indice)).trim(),
    ),
  }
}

export function lectorDeTokensDelDocumento(raiz: HTMLElement): LectorDeToken {
  const estilo = getComputedStyle(raiz)
  return (nombre) => estilo.getPropertyValue(nombre)
}
