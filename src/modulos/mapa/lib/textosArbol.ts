// Textos que se arman con los datos de un árbol de la lista («S01-A001, Molle»).
import type { ArbolResumen } from '@/api/cliente'
import { TEXTOS_ESPECIE } from '@/config/constantes'

// Si el árbol es de la especie seleccionada, el texto lo dice («S01-A012, Huarango. Especie seleccionada»):
// la estrella del mapa no debe ser lo único que lo cuente.
export function nombreAccesibleArbol(
  arbol: Pick<ArbolResumen, 'codigo' | 'nombre_comun'>,
  textoSinNombre: string,
  deEspecieResaltada = false,
): string {
  const base = `${arbol.codigo}, ${arbol.nombre_comun ?? textoSinNombre}`
  return deEspecieResaltada ? `${base}. ${TEXTOS_ESPECIE.seleccionada}` : base
}
