// Los textos de los conteos: «57 vivos (de ellos 56 sin ubicar)», «45 muertos», «2 en revisión».
import { REGION_INTERFAZ, TEXTOS_CONTEOS } from '@/config/constantes'

const FORMATO_ENTERO = new Intl.NumberFormat(REGION_INTERFAZ, { maximumFractionDigits: 0 })
const entero = (valor: number) => FORMATO_ENTERO.format(valor)

export function textoVivos(vivos: number, sinUbicar: number): string {
  const unidad = vivos === 1 ? TEXTOS_CONTEOS.vivo : TEXTOS_CONTEOS.vivos
  const deEllos = TEXTOS_CONTEOS.deEllosSinUbicar.replace('{n}', entero(sinUbicar))
  return `${entero(vivos)} ${unidad} (${deEllos})`
}

export function textoMuertos(muertos: number): string {
  return `${entero(muertos)} ${muertos === 1 ? TEXTOS_CONTEOS.muerto : TEXTOS_CONTEOS.muertos}`
}

export function textoEnRevision(enRevision: number): string {
  return `${entero(enRevision)} ${TEXTOS_CONTEOS.enRevision}`
}
