// Las especies de un sector abierto con su conteo, para el selector del panel. Agrupa con la misma clave que
// Inicio y Especies (`claveDeEspecie`). Cuenta todos los ejemplares de la lista, tengan ubicación o no.
import type { ArbolFeature } from '@/api/cliente'
import { claveDeEspecie } from '@/compartido/especiesPorZona'
import { REGION_INTERFAZ } from '@/config/constantes'

export interface EspecieDelSector {
  clave: string
  nombreComun: string | null
  nombreCientifico: string | null
  cantidad: number
}

const limpio = (texto: string | null) => texto?.trim() || null

// Cómo se llama la especie en pantalla: el nombre común y, si falta, el científico
export function nombreDeEspecie(
  especie: Pick<EspecieDelSector, 'nombreComun' | 'nombreCientifico'>,
): string {
  return especie.nombreComun ?? especie.nombreCientifico ?? ''
}

export function especiesDelSector(arboles: readonly ArbolFeature[]): EspecieDelSector[] {
  const porClave = new Map<string, EspecieDelSector>()
  for (const { properties } of arboles) {
    const clave = claveDeEspecie(properties)
    if (clave === null) continue
    const existente = porClave.get(clave)
    if (existente) {
      existente.cantidad += 1
      existente.nombreComun ??= limpio(properties.nombre_comun)
    } else {
      porClave.set(clave, {
        clave,
        nombreComun: limpio(properties.nombre_comun),
        nombreCientifico: limpio(properties.nombre_cientifico),
        cantidad: 1,
      })
    }
  }
  return [...porClave.values()].sort(
    (a, b) =>
      b.cantidad - a.cantidad ||
      nombreDeEspecie(a).localeCompare(nombreDeEspecie(b), REGION_INTERFAZ),
  )
}
