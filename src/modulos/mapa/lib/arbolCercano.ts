// El árbol más cercano al puntero, en píxeles de pantalla: así un punto chico también se acierta
// con el dedo aunque el toque caiga un poco al costado.

export interface PosicionEnPantalla {
  x: number
  y: number
}

export interface CandidatoDeArbol extends PosicionEnPantalla {
  codigo: string
}

// Código del árbol más cercano a `puntero`, o null si ninguno está a `distanciaMaximaPx` o menos.
export function arbolMasCercano(
  puntero: PosicionEnPantalla,
  candidatos: readonly CandidatoDeArbol[],
  distanciaMaximaPx: number,
): string | null {
  let codigoCercano: string | null = null
  let distanciaMenor = distanciaMaximaPx
  for (const candidato of candidatos) {
    const distancia = Math.hypot(candidato.x - puntero.x, candidato.y - puntero.y)
    if (distancia <= distanciaMenor) {
      distanciaMenor = distancia
      codigoCercano = candidato.codigo
    }
  }
  return codigoCercano
}
