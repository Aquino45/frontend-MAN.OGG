// Rango de códigos por sector: «S01» + de «A034» a «A234» → S01-A034 … S01-A234.
import type { ArbolFeature } from '@/api/cliente'

const PATRON_CODIGO = /^(S\d{2})-/
const PATRON_EXTREMO = /^([A-Z]?)(\d{1,3})$/
const DIGITOS = 3

export type ErrorDeRango = 'incompleto' | 'formato' | 'letras' | 'invertido'

export type Rango = { codigos: string[] } | { error: ErrorDeRango }

// Sectores que aparecen en los códigos cargados, en orden
export function sectoresDeCodigos(arboles: readonly ArbolFeature[]): string[] {
  const prefijos = arboles.flatMap(
    (arbol) => PATRON_CODIGO.exec(arbol.properties.codigo)?.[1] ?? [],
  )
  return [...new Set(prefijos)].sort()
}

// Admite «a34», «A034» o el código entero, si es del sector elegido
function leerExtremo(sector: string, texto: string) {
  let limpio = texto.trim().toUpperCase()
  if (limpio.startsWith(`${sector}-`)) limpio = limpio.slice(sector.length + 1)
  const partes = PATRON_EXTREMO.exec(limpio)
  return partes ? { letra: partes[1], numero: Number(partes[2]) } : null
}

export function codigosDelRango(sector: string, desde: string, hasta: string): Rango {
  if (desde.trim() === '' || hasta.trim() === '') return { error: 'incompleto' }
  const primero = leerExtremo(sector, desde)
  const ultimo = leerExtremo(sector, hasta)
  if (!primero || !ultimo) return { error: 'formato' }
  if (primero.letra !== ultimo.letra) return { error: 'letras' }
  if (primero.numero > ultimo.numero) return { error: 'invertido' }
  return {
    codigos: Array.from({ length: ultimo.numero - primero.numero + 1 }, (_, indice) => {
      const numero = String(primero.numero + indice).padStart(DIGITOS, '0')
      return `${sector}-${primero.letra}${numero}`
    }),
  }
}

export interface DatosDePlaca {
  codigo: string
  nombre: string
}

export function datosDePlaca(arbol: ArbolFeature): DatosDePlaca {
  return { codigo: arbol.properties.codigo, nombre: arbol.properties.nombre_comun ?? '' }
}

export function separarPorExistencia(
  codigos: readonly string[],
  arboles: readonly ArbolFeature[],
): { placas: DatosDePlaca[]; faltantes: string[] } {
  const porCodigo = new Map(arboles.map((arbol) => [arbol.properties.codigo, arbol]))
  const placas: DatosDePlaca[] = []
  const faltantes: string[] = []
  for (const codigo of codigos) {
    const arbol = porCodigo.get(codigo)
    if (arbol) placas.push(datosDePlaca(arbol))
    else faltantes.push(codigo)
  }
  return { placas, faltantes }
}
