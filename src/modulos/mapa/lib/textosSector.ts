// Textos que se arman con el conteo de un sector (de /conteos): «8 árboles», «(4 muertos)» y el nombre accesible
// «Sector 1, 8 árboles (4 muertos)». El total es vivos + muertos; «sin ubicar» no se muestra. Sin conteo (cargando
// o con error) no hay números: solo el nombre.
import { totalDeArboles, type Conteo } from '@/compartido/conteos'
import { textoArboles, textoMuertos } from '@/compartido/textosConteos'
import { TEXTOS_MAPA } from '@/config/constantes'

const sinArboles = (conteo: Conteo) => totalDeArboles(conteo) === 0

// Las líneas que se escriben en el sector: «N árboles» y, si hay muertos, «(N muertos)» en una segunda línea.
// Un sector sin árboles lo dice con palabras; sin conteo (null) no hay líneas.
export function lineasDeConteoSector(conteo: Conteo | null): string[] {
  if (conteo === null) return []
  if (sinArboles(conteo)) return [TEXTOS_MAPA.sinArboles]
  const total = totalDeArboles(conteo)
  const lineas = [textoArboles(total, 0)]
  if (conteo.muertos > 0) lineas.push(`(${textoMuertos(conteo.muertos)})`)
  return lineas
}

// El mismo texto que se ve, en una sola frase: «Sector 1, 8 árboles (4 muertos)»
export function nombreAccesibleSector(
  sector: { nombre: string; provisional: boolean },
  conteo: Conteo | null,
): string {
  const partes = [sector.nombre]
  if (conteo !== null) {
    partes.push(
      sinArboles(conteo)
        ? TEXTOS_MAPA.sinArboles
        : textoArboles(totalDeArboles(conteo), conteo.muertos),
    )
  }
  if (sector.provisional) partes.push(TEXTOS_MAPA.limitesProvisionales)
  return partes.join(', ')
}
