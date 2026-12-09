// Textos de la lista de especies que se arman con el nombre y el conteo.
import { REGION_INTERFAZ, TEXTOS_ESPECIE } from '@/config/constantes'

const FORMATO_ENTERO = new Intl.NumberFormat(REGION_INTERFAZ, { maximumFractionDigits: 0 })

// «1 ejemplar», «34 ejemplares»
export function textoEjemplares(cantidad: number): string {
  const unidad = cantidad === 1 ? TEXTOS_ESPECIE.ejemplar : TEXTOS_ESPECIE.ejemplares
  return `${FORMATO_ENTERO.format(cantidad)} ${unidad}`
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
