// Textos del selector de especies que se arman con el nombre y el conteo.
import { TEXTOS_ESPECIE } from '@/config/constantes'

// Nombre accesible del botón de una especie: «Molle (3)»
export function etiquetaDeEspecie(nombre: string, cantidad: number): string {
  return `${nombre} (${cantidad})`
}

// Lo que se anuncia a los lectores de pantalla al elegir o quitar una especie
export function anuncioDeEspecie(nombre: string | null, cantidad: number): string {
  if (nombre === null) return TEXTOS_ESPECIE.sinResaltado
  const inicio =
    cantidad === 1
      ? TEXTOS_ESPECIE.resaltandoSingular
      : `Resaltando ${cantidad} ${TEXTOS_ESPECIE.resaltandoPlural}`
  return `${inicio} ${nombre} en el mapa`
}
