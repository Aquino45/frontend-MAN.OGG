// Cifras de la página de Inicio: se calculan con los sectores y los árboles que trae la API.
// Función pura: no pide datos ni escribe nada; los números nunca se escriben a mano.
import type { ArbolFeature, SectorFeature } from '@/api/cliente'

export interface Cifras {
  // Total de árboles que trae la API
  totalArboles: number
  sectores: number
  // Nombres científicos distintos entre los árboles
  especiesIdentificadas: number
}

export function calcularCifras(
  sectores: readonly SectorFeature[],
  arboles: readonly ArbolFeature[],
): Cifras {
  const especies = new Set<string>()
  for (const { properties } of arboles) {
    const nombre = properties.nombre_cientifico?.trim()
    if (nombre) especies.add(nombre)
  }
  return {
    totalArboles: arboles.length,
    sectores: sectores.length,
    especiesIdentificadas: especies.size,
  }
}
