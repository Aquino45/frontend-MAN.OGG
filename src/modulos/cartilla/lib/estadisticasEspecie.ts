// Números de una especie, calculados de los árboles que trae la API (nada escrito en el código):
// altura promedio y rango, y CO₂ almacenado total. Un árbol sin dato no se suma ni entra al promedio:
// se cuenta aparte. Función pura.
import type { ArbolResumen } from '@/api/cliente'

export interface AlturasDeEspecie {
  promedio: number | null
  minimo: number | null
  maximo: number | null
  // Árboles con altura medida
  medidos: number
}

export interface Co2DeEspecie {
  // null si ningún árbol tiene CO₂
  totalKg: number | null
  conDato: number
  sinDato: number
  // De los que tienen dato, cuántos son valores simulados
  simulados: number
}

export interface EstadisticasEspecie {
  ejemplares: number
  altura: AlturasDeEspecie
  co2: Co2DeEspecie
}

const esNumero = (valor: number | null): valor is number => valor !== null && Number.isFinite(valor)

export function estadisticasDeEspecie(arboles: readonly ArbolResumen[]): EstadisticasEspecie {
  const alturas = arboles.map((arbol) => arbol.altura_total_m).filter(esNumero)
  const conCo2 = arboles.filter((arbol) => esNumero(arbol.co2_almacenado_kg))
  const sumaCo2 = conCo2.reduce((suma, arbol) => suma + (arbol.co2_almacenado_kg ?? 0), 0)
  return {
    ejemplares: arboles.length,
    altura: {
      promedio: alturas.length === 0 ? null : alturas.reduce((a, b) => a + b, 0) / alturas.length,
      minimo: alturas.length === 0 ? null : Math.min(...alturas),
      maximo: alturas.length === 0 ? null : Math.max(...alturas),
      medidos: alturas.length,
    },
    co2: {
      totalKg: conCo2.length === 0 ? null : sumaCo2,
      conDato: conCo2.length,
      sinDato: arboles.length - conCo2.length,
      simulados: conCo2.filter((arbol) => arbol.co2_simulado).length,
    },
  }
}
