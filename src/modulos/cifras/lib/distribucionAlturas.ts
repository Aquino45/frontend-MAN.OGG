// Cuántos árboles caen en cada tramo de altura, de los que trae la API. Un árbol sin altura no entra a
// ningún tramo: se cuenta aparte. Función pura.
import type { ArbolResumen } from '@/api/cliente'

export interface TramoAltura {
  // Desde esta altura (incluida) hasta la otra (sin incluir); null es sin límite por ese lado
  desde: number | null
  hasta: number | null
  cantidad: number
}

export interface DistribucionAlturas {
  tramos: TramoAltura[]
  medidos: number
  sinMedida: number
}

export function distribucionDeAlturas(
  arboles: readonly ArbolResumen[],
  limites: readonly number[],
): DistribucionAlturas {
  const alturas = arboles
    .map((arbol) => arbol.altura_total_m)
    .filter((altura): altura is number => altura !== null && Number.isFinite(altura))
  const tramos = [null, ...limites].map((desde, indice) => {
    const hasta = limites[indice] ?? null
    const cantidad = alturas.filter(
      (altura) => (desde === null || altura >= desde) && (hasta === null || altura < hasta),
    ).length
    return { desde, hasta, cantidad }
  })
  return { tramos, medidos: alturas.length, sinMedida: arboles.length - alturas.length }
}
