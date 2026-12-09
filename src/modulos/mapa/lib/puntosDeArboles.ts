// Los árboles de un sector tal como se dibujan en el mapa, en las tres vistas: solo los que tienen
// ubicación, con los de la especie seleccionada al final (lo último que se dibuja queda encima) y con
// su paso en la cascada de entrada.
import type { ArbolFeature, ArbolResumen } from '@/api/cliente'
import { claveDeEspecie } from '@/compartido/especiesPorZona'
import { MAPA_PASOS_CASCADA } from '@/config/constantes'

export interface PuntoDeArbol {
  arbol: ArbolResumen
  // [longitud, latitud] del contrato
  posicion: readonly [number, number]
  // Lugar en la cascada de entrada: sube de a uno hasta el tope y ahí se queda
  paso: number
  // Es de la especie seleccionada en la lista: se dibuja como estrella
  deEspecieResaltada: boolean
}

export function puntosDeArboles(
  arboles: readonly ArbolFeature[],
  claveEspecie: string | null = null,
): PuntoDeArbol[] {
  const esDeLaEspecie = (arbol: ArbolFeature) =>
    claveEspecie !== null && claveDeEspecie(arbol.properties) === claveEspecie
  const resaltadosAlFinal = [
    ...arboles.filter((arbol) => !esDeLaEspecie(arbol)),
    ...arboles.filter(esDeLaEspecie),
  ]
  const puntos: PuntoDeArbol[] = []
  for (const arbol of resaltadosAlFinal) {
    if (arbol.geometry === null) continue
    const [longitud, latitud] = arbol.geometry.coordinates
    puntos.push({
      arbol: arbol.properties,
      posicion: [longitud, latitud],
      paso: Math.min(puntos.length, MAPA_PASOS_CASCADA),
      deEspecieResaltada: esDeLaEspecie(arbol),
    })
  }
  return puntos
}
