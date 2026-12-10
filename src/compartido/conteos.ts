// Los conteos de árboles que entrega /conteos (una fila por sector y especie). Solo suma filas del endpoint:
// no recuenta árboles. Los usan Cifras, la cartilla, el panel del sector y la lista de Especies.
// Función pura. Un árbol cae en una sola categoría: vivo publicado, sin ubicar, muerto o en revisión.
import type { ConteoFila } from '@/api/cliente'
import { claveDeEspecie } from './especiesPorZona'

export interface Conteo {
  // Publicados más sin ubicar: son los «ejemplares»
  vivos: number
  // Vivos que salen en el mapa
  vivosPublicados: number
  // Vivos sin coordenadas (ya están dentro de `vivos`)
  sinUbicar: number
  muertos: number
  // Vivos con coordenadas en revisión por otro motivo (no cuentan en `vivos`)
  enRevision: number
}

export const CONTEO_VACIO: Conteo = {
  vivos: 0,
  vivosPublicados: 0,
  sinUbicar: 0,
  muertos: 0,
  enRevision: 0,
}

export function sumarConteos(filas: readonly ConteoFila[]): Conteo {
  return filas.reduce<Conteo>(
    (suma, fila) => ({
      vivos: suma.vivos + fila.vivos,
      vivosPublicados: suma.vivosPublicados + fila.vivos_publicados,
      sinUbicar: suma.sinUbicar + fila.sin_ubicar,
      muertos: suma.muertos + fila.muertos,
      enRevision: suma.enRevision + fila.en_revision,
    }),
    CONTEO_VACIO,
  )
}

export const conteoDelCampus = sumarConteos

// El total de árboles de un conteo: vivos (publicados y sin ubicar) más muertos. Los en revisión no cuentan.
export const totalDeArboles = (conteo: Conteo): number => conteo.vivos + conteo.muertos

export function conteoDeSector(filas: readonly ConteoFila[], sectorId: number): Conteo {
  return sumarConteos(filas.filter((fila) => fila.sector === sectorId))
}

export interface EspecieConConteo {
  // La misma clave de especie de todo el sitio (`claveDeEspecie`)
  clave: string
  nombreComun: string | null
  nombreCientifico: string | null
  conteo: Conteo
}

const limpio = (texto: string | null) => texto?.trim() || null

// Las especies de las filas (de un sector, o de todo el campus), con sus conteos sumados. Sin ordenar: quien
// la usa ordena. Una fila sin ningún nombre no forma una especie.
export function especiesConConteo(
  filas: readonly ConteoFila[],
  sectorId?: number,
): EspecieConConteo[] {
  const grupos = new Map<string, { especie: EspecieConConteo; filas: ConteoFila[] }>()
  for (const fila of filas) {
    if (sectorId !== undefined && fila.sector !== sectorId) continue
    const clave = claveDeEspecie(fila)
    if (clave === null) continue
    const existente = grupos.get(clave)
    if (existente) {
      existente.filas.push(fila)
      existente.especie.nombreComun ??= limpio(fila.nombre_comun)
      existente.especie.nombreCientifico ??= limpio(fila.nombre_cientifico)
    } else {
      grupos.set(clave, {
        especie: {
          clave,
          nombreComun: limpio(fila.nombre_comun),
          nombreCientifico: limpio(fila.nombre_cientifico),
          conteo: CONTEO_VACIO,
        },
        filas: [fila],
      })
    }
  }
  return [...grupos.values()].map(({ especie, filas: deLaEspecie }) => ({
    ...especie,
    conteo: sumarConteos(deLaEspecie),
  }))
}

// El conteo de una especie en todo el campus; null si /conteos no trae ninguna fila suya
export function conteoDeEspecie(filas: readonly ConteoFila[], clave: string): Conteo | null {
  const deLaEspecie = filas.filter((fila) => claveDeEspecie(fila) === clave)
  return deLaEspecie.length === 0 ? null : sumarConteos(deLaEspecie)
}
