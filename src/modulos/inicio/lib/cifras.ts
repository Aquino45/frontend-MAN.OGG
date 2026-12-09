// Cifras de la página de Inicio: se calculan con los sectores y los árboles que trae la API.
// Función pura: no pide datos ni escribe nada; los números nunca se escriben a mano.
import type { ArbolFeature, SectorFeature } from '@/api/cliente'
import { contarEspecies } from '@/compartido/especiesPorZona'

export interface Cifras {
  // Total de árboles que trae la API
  totalArboles: number
  sectores: number
  // Especies distintas (por nombre científico o, si falta, común): la misma cuenta que Cifras
  especiesIdentificadas: number
}

export function calcularCifras(
  sectores: readonly SectorFeature[],
  arboles: readonly ArbolFeature[],
): Cifras {
  return {
    totalArboles: arboles.length,
    sectores: sectores.length,
    especiesIdentificadas: contarEspecies(arboles),
  }
}
