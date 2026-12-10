import type { SectorFeature } from '@/api/cliente'

export interface SectorDeLeyenda {
  id: number
  nombre: string
  provisional: boolean
}

export function sectoresParaLeyenda(sectores: readonly SectorFeature[]): SectorDeLeyenda[] {
  return sectores.map(({ properties }) => ({
    id: properties.id,
    nombre: properties.nombre,
    provisional: properties.provisional,
  }))
}
