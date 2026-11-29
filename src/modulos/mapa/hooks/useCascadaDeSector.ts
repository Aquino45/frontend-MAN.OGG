// La cascada de los puntos de un sector sale una sola vez por carga de la página, sea cual sea la
// vista del mapa en que se entre. Con «reducir movimiento» no hay cascada.
import { useEffect, useState } from 'react'
import { usePideMenosMovimiento } from '@/compartido/usePideMenosMovimiento'

// Sectores cuyos puntos ya hicieron su cascada en esta carga de la página
const sectoresConCascada = new Set<number>()

export function useCascadaDeSector(sectorId: number): boolean {
  const pideMenosMovimiento = usePideMenosMovimiento()
  const [esLaPrimeraVez] = useState(() => !sectoresConCascada.has(sectorId))
  useEffect(() => {
    sectoresConCascada.add(sectorId)
  }, [sectorId])
  return esLaPrimeraVez && !pideMenosMovimiento
}
