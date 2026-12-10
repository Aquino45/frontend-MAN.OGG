// Color de cada sector del mapa. Sale del id (estable aunque cambie el orden en que llegan los sectores o se
// agreguen otros) y apunta a un token de la paleta categórica de `styles/tokens.css`. Con más sectores que
// colores la paleta se repite en ciclo.
import {
  SECTOR_COLORES_CANTIDAD,
  SECTOR_PREFIJO_TOKEN_COLOR,
  SECTOR_PREFIJO_TOKEN_SOLIDO,
} from '@/config/constantes'

// Posición del color del sector en la paleta, de 0 a SECTOR_COLORES_CANTIDAD - 1
export function indiceColorDeSector(sectorId: number): number {
  const entero = Number.isFinite(sectorId) ? Math.trunc(sectorId) : 1
  return (
    (((entero - 1) % SECTOR_COLORES_CANTIDAD) + SECTOR_COLORES_CANTIDAD) % SECTOR_COLORES_CANTIDAD
  )
}

export function nombreTokenColorDeSector(indice: number): string {
  return `${SECTOR_PREFIJO_TOKEN_COLOR}${indice}`
}

export function variableColorDeSector(sectorId: number): string {
  return `var(${nombreTokenColorDeSector(indiceColorDeSector(sectorId))})`
}

// El mismo color en su versión maciza (para rellenos con texto blanco encima)
export function variableSolidaDeSector(sectorId: number): string {
  return `var(${SECTOR_PREFIJO_TOKEN_SOLIDO}${indiceColorDeSector(sectorId)})`
}
