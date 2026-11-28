// Colores de las capas de los sectores en Calles y Satélite. MapLibre no entiende `var(--token)`, así que se leen
// los valores ya resueltos de los tokens en el momento de dibujar (y al cambiar el tema).

export interface ColoresSatelite {
  borde: string
  relleno: string
  contorno: string
}

const TOKENS_POR_COLOR: Record<keyof ColoresSatelite, string> = {
  borde: '--mapa-borde',
  relleno: '--mapa-relleno-resaltado',
  contorno: '--punto-borde',
}

type LectorDeToken = (nombre: string) => string

export function leerColoresSatelite(leer: LectorDeToken): ColoresSatelite {
  const colores = {} as ColoresSatelite
  for (const [clave, token] of Object.entries(TOKENS_POR_COLOR)) {
    colores[clave as keyof ColoresSatelite] = leer(token).trim()
  }
  return colores
}

export function lectorDeTokensDelDocumento(raiz: HTMLElement): LectorDeToken {
  const estilo = getComputedStyle(raiz)
  return (nombre) => estilo.getPropertyValue(nombre)
}
