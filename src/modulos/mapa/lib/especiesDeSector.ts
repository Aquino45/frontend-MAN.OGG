// Las especies de un sector abierto para la lista del panel: salen de las filas de /conteos de ese sector (una
// tarjeta por especie, la «sin identificar» al final). Los números son los de /conteos: «ejemplares» son los
// vivos (publicados más sin ubicar) y los muertos van aparte. De la lista de árboles solo sale el árbol que abre
// la cartilla de la especie; una especie sin ningún árbol publicado no tiene ese código y no se puede abrir.
import type { ArbolFeature, ConteoFila } from '@/api/cliente'
import { especiesConConteo, type Conteo } from '@/compartido/conteos'
import { claveDeEspecie } from '@/compartido/especiesPorZona'
import { esSinIdentificar } from '@/compartido/especieSinIdentificar'
import { REGION_INTERFAZ } from '@/config/constantes'
import { codigoRepresentativo } from './arbolRepresentativo'

export interface EspecieDelSector {
  clave: string
  nombreComun: string | null
  nombreCientifico: string | null
  // Ejemplares: los vivos de /conteos (publicados más sin ubicar)
  cantidad: number
  muertos: number
  conteo: Conteo
  // Árbol publicado que abre la cartilla de la especie (el código solo va en la URL); null si no hay ninguno
  codigoRepresentativo: string | null
}

// Cómo se llama la especie en pantalla: el nombre común y, si falta, el científico
export function nombreDeEspecie(
  especie: Pick<EspecieDelSector, 'nombreComun' | 'nombreCientifico'>,
): string {
  return especie.nombreComun ?? especie.nombreCientifico ?? ''
}

type Propiedades = ArbolFeature['properties']

// `filasDelSector` son las filas de /conteos de ese sector; `arboles`, los árboles publicados del sector.
export function especiesDelSector(
  arboles: readonly ArbolFeature[],
  filasDelSector: readonly ConteoFila[],
): EspecieDelSector[] {
  const arbolesPorClave = new Map<string, Propiedades[]>()
  for (const { properties } of arboles) {
    const clave = claveDeEspecie(properties)
    if (clave === null) continue
    arbolesPorClave.set(clave, [...(arbolesPorClave.get(clave) ?? []), properties])
  }
  return especiesConConteo(filasDelSector)
    .filter(({ conteo }) => conteo.vivos > 0 || conteo.muertos > 0)
    .map(({ clave, nombreComun, nombreCientifico, conteo }) => ({
      clave,
      nombreComun,
      nombreCientifico,
      cantidad: conteo.vivos,
      muertos: conteo.muertos,
      conteo,
      codigoRepresentativo: codigoRepresentativo(arbolesPorClave.get(clave) ?? []),
    }))
    .sort(
      (a, b) =>
        // La especie sin identificar siempre al final, sin importar cuántos ejemplares tenga
        Number(esSinIdentificar(a)) - Number(esSinIdentificar(b)) ||
        b.cantidad - a.cantidad ||
        nombreDeEspecie(a).localeCompare(nombreDeEspecie(b), REGION_INTERFAZ),
    )
}
