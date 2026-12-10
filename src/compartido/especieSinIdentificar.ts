// Los árboles que aún no tienen especie confirmada («No identificado» / «Por verificar»). Lo usan la lista de
// especies del sector (van al final) y la cartilla de especie (no tienen historia ni datos curiosos).
import { ESPECIE_SIN_IDENTIFICAR, REGION_INTERFAZ } from '@/config/constantes'

interface NombresDeEspecie {
  nombreComun: string | null
  nombreCientifico: string | null
}

const normalizar = (texto: string | null) =>
  (texto ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase(REGION_INTERFAZ)
    .split(/\s+/)
    .filter(Boolean)
    .join(' ')

const NOMBRES_COMUNES_SIN_IDENTIFICAR = new Set(
  ESPECIE_SIN_IDENTIFICAR.nombresComunes.map(normalizar),
)
const NOMBRES_CIENTIFICOS_SIN_IDENTIFICAR = new Set(
  ESPECIE_SIN_IDENTIFICAR.nombresCientificos.map(normalizar),
)

// Los árboles que aún no tienen especie confirmada («No identificado» / «Por verificar»)
export function esSinIdentificar(especie: NombresDeEspecie): boolean {
  return (
    NOMBRES_COMUNES_SIN_IDENTIFICAR.has(normalizar(especie.nombreComun)) ||
    NOMBRES_CIENTIFICOS_SIN_IDENTIFICAR.has(normalizar(especie.nombreCientifico))
  )
}
