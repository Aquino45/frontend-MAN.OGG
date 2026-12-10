// Los textos de los conteos: «102 árboles (45 muertos)», «57 ejemplares (3 muertos)» y «2 en revisión».
// Cada número va con su palabra, en singular o plural. Sin muertos no hay paréntesis. «Sin ubicar» no se muestra.
import { REGION_INTERFAZ, TEXTOS_CONTEOS, TEXTOS_ESPECIE } from '@/config/constantes'

const FORMATO_ENTERO = new Intl.NumberFormat(REGION_INTERFAZ, { maximumFractionDigits: 0 })
const entero = (valor: number) => FORMATO_ENTERO.format(valor)
const cantidadDe = (valor: number, singular: string, plural: string) =>
  `${entero(valor)} ${valor === 1 ? singular : plural}`

export function textoMuertos(muertos: number): string {
  return cantidadDe(muertos, TEXTOS_CONTEOS.muerto, TEXTOS_CONTEOS.muertos)
}

const conMuertos = (texto: string, muertos: number) =>
  muertos > 0 ? `${texto} (${textoMuertos(muertos)})` : texto

// «N árboles (N muertos)»: `total` ya es vivos + muertos
export function textoArboles(total: number, muertos: number): string {
  return conMuertos(cantidadDe(total, TEXTOS_CONTEOS.arbol, TEXTOS_CONTEOS.arboles), muertos)
}

// «N ejemplares (N muertos)»: los ejemplares son los vivos
export function textoEjemplaresConMuertos(vivos: number, muertos: number): string {
  return conMuertos(cantidadDe(vivos, TEXTOS_ESPECIE.ejemplar, TEXTOS_ESPECIE.ejemplares), muertos)
}

export function textoEnRevision(enRevision: number): string {
  return `${entero(enRevision)} ${TEXTOS_CONTEOS.enRevision}`
}
