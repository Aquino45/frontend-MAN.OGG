// Filas de /conteos armadas para los tests: la forma del contrato con `vivos` ya sumado. Son datos de prueba,
// no datos del censo.
import type { ConteoFila } from '@/api/cliente'

interface Cantidades {
  vivosPublicados?: number
  sinUbicar?: number
  muertos?: number
  enRevision?: number
}

export function filaDeConteo(
  sector: number,
  nombreComun: string | null,
  nombreCientifico: string | null,
  { vivosPublicados = 0, sinUbicar = 0, muertos = 0, enRevision = 0 }: Cantidades = {},
): ConteoFila {
  return {
    sector,
    nombre_comun: nombreComun,
    nombre_cientifico: nombreCientifico,
    vivos_publicados: vivosPublicados,
    sin_ubicar: sinUbicar,
    vivos: vivosPublicados + sinUbicar,
    muertos,
    en_revision: enRevision,
  }
}

// Sector 1: Molle (1 publicado, 2 sin ubicar, 3 muertos, 1 en revisión), Huarango (2 publicados) y No identificado
// (9 muertos y 1 vivo: más que ninguna, para probar que va al final). Sector 3: Molle sin ningún árbol publicado
// (solo 2 sin ubicar y 1 muerto).
export function filasDePrueba(): ConteoFila[] {
  return [
    filaDeConteo(1, 'Molle', 'Schinus molle', {
      vivosPublicados: 1,
      sinUbicar: 2,
      muertos: 3,
      enRevision: 1,
    }),
    filaDeConteo(1, 'No identificado', 'Por verificar', { vivosPublicados: 1, muertos: 9 }),
    filaDeConteo(1, 'Huarango', 'Prosopis pallida', { vivosPublicados: 2 }),
    filaDeConteo(3, 'Molle', 'Schinus molle', { sinUbicar: 2, muertos: 1 }),
  ]
}
