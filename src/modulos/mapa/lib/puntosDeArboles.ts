// Los árboles de un sector tal como se dibujan en el mapa, en las tres vistas: solo los que tienen
// ubicación, con los destacados al final (lo último que se dibuja queda encima) y con su paso en
// la cascada de entrada.
import type { ArbolFeature, ArbolResumen } from '@/api/cliente'
import { MAPA_PASOS_CASCADA } from '@/config/constantes'

export interface PuntoDeArbol {
  arbol: ArbolResumen
  // [longitud, latitud] del contrato
  posicion: readonly [number, number]
  // Lugar en la cascada de entrada: sube de a uno hasta el tope y ahí se queda
  paso: number
}

export function puntosDeArboles(arboles: readonly ArbolFeature[]): PuntoDeArbol[] {
  const destacadosAlFinal = [
    ...arboles.filter((arbol) => !arbol.properties.destacado),
    ...arboles.filter((arbol) => arbol.properties.destacado),
  ]
  const puntos: PuntoDeArbol[] = []
  for (const arbol of destacadosAlFinal) {
    if (arbol.geometry === null) continue
    const [longitud, latitud] = arbol.geometry.coordinates
    puntos.push({
      arbol: arbol.properties,
      posicion: [longitud, latitud],
      paso: Math.min(puntos.length, MAPA_PASOS_CASCADA),
    })
  }
  return puntos
}
