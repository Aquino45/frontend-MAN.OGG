// Las especies de un sector abierto con su conteo, para la lista del panel (la «sin identificar» al final). Agrupa con la misma clave que
// Inicio y Especies (`claveDeEspecie`). Cuenta todos los ejemplares de la lista, tengan ubicación o no.
import type { ArbolFeature } from '@/api/cliente'
import { claveDeEspecie } from '@/compartido/especiesPorZona'
import { esSinIdentificar } from '@/compartido/especieSinIdentificar'
import { REGION_INTERFAZ } from '@/config/constantes'
import { codigoRepresentativo } from './arbolRepresentativo'

export interface EspecieDelSector {
  clave: string
  nombreComun: string | null
  nombreCientifico: string | null
  cantidad: number
  // Árbol que abre la cartilla de la especie (el código solo va en la URL)
  codigoRepresentativo: string
}

const limpio = (texto: string | null) => texto?.trim() || null

// Cómo se llama la especie en pantalla: el nombre común y, si falta, el científico
export function nombreDeEspecie(
  especie: Pick<EspecieDelSector, 'nombreComun' | 'nombreCientifico'>,
): string {
  return especie.nombreComun ?? especie.nombreCientifico ?? ''
}

type Propiedades = ArbolFeature['properties']

export function especiesDelSector(arboles: readonly ArbolFeature[]): EspecieDelSector[] {
  const porClave = new Map<string, { especie: EspecieDelSector; miembros: Propiedades[] }>()
  for (const { properties } of arboles) {
    const clave = claveDeEspecie(properties)
    if (clave === null) continue
    const existente = porClave.get(clave)
    if (existente) {
      existente.especie.cantidad += 1
      existente.especie.nombreComun ??= limpio(properties.nombre_comun)
      existente.miembros.push(properties)
    } else {
      porClave.set(clave, {
        especie: {
          clave,
          nombreComun: limpio(properties.nombre_comun),
          nombreCientifico: limpio(properties.nombre_cientifico),
          cantidad: 1,
          codigoRepresentativo: properties.codigo,
        },
        miembros: [properties],
      })
    }
  }
  return [...porClave.values()]
    .map(({ especie, miembros }) => ({
      ...especie,
      codigoRepresentativo: codigoRepresentativo(miembros) ?? especie.codigoRepresentativo,
    }))
    .sort(
      (a, b) =>
        // La especie sin identificar siempre al final, sin importar cuántos ejemplares tenga
        Number(esSinIdentificar(a)) - Number(esSinIdentificar(b)) ||
        b.cantidad - a.cantidad ||
        nombreDeEspecie(a).localeCompare(nombreDeEspecie(b), REGION_INTERFAZ),
    )
}
