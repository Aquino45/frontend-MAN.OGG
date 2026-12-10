// Los datos de la cartilla de una especie: la especie del árbol pedido, todos sus ejemplares del campus,
// sus números, su ficha y una foto. Función pura: recibe lo que ya pidió el hook.
import type { Arbol, ArbolFeature, ArbolResumen } from '@/api/cliente'
import { esSinIdentificar } from '@/compartido/especieSinIdentificar'
import { claveDeEspecie } from '@/compartido/especiesPorZona'
import { estadisticasDeEspecie, type EstadisticasEspecie } from '@/compartido/estadisticasEspecie'
import { REGION_INTERFAZ } from '@/config/constantes'

export interface FotoDeEspecie {
  // Foto completa y miniatura de un ejemplar; al menos una no es null
  url: string | null
  miniaturaUrl: string | null
}

export interface DatosEspecie {
  // null si el árbol no tiene ningún nombre: se muestra solo, como «especie sin identificar»
  clave: string | null
  nombreComun: string | null
  nombreCientifico: string | null
  arboles: ArbolResumen[]
  estadisticas: EstadisticasEspecie
  // Sin nombre o «No identificado» / «Por verificar»: la cartilla no lleva historia ni datos curiosos
  sinIdentificar: boolean
  // Ficha publicada de la especie (viene con el detalle del árbol); null si no hay
  ficha: Arbol['ficha_especie']
  foto: FotoDeEspecie | null
  // Árbol al que hay que pedir la foto grande porque el abierto no tiene; null si no hace falta
  codigoDeFoto: string | null
}

const limpio = (texto: string | null) => texto?.trim() || null

// `detalle` es la cartilla del árbol pedido, si ya llegó: de ahí salen la ficha y la foto completa.
export function datosDeEspecie(
  todos: readonly ArbolFeature[],
  codigo: string,
  detalle: Arbol | null,
): DatosEspecie | null {
  const pedido = todos.find((arbol) => arbol.properties.codigo === codigo)
  if (!pedido) return null
  const clave = claveDeEspecie(pedido.properties)
  const ejemplares =
    clave === null
      ? [pedido.properties]
      : todos.map((arbol) => arbol.properties).filter((p) => claveDeEspecie(p) === clave)
  // El primero por código que tenga foto, para que no dependa del orden en que llega la API
  const conFoto = [...ejemplares]
    .sort((a, b) => a.codigo.localeCompare(b.codigo, REGION_INTERFAZ, { numeric: true }))
    .find((p) => p.foto_miniatura_url !== null)
  const url = detalle?.foto_url ?? null
  const propia = url !== null || (detalle?.foto_miniatura_url ?? null) !== null
  const miniaturaUrl = propia
    ? (detalle?.foto_miniatura_url ?? null)
    : (conFoto?.foto_miniatura_url ?? null)
  const nombreComun = limpio(pedido.properties.nombre_comun)
  const nombreCientifico = limpio(pedido.properties.nombre_cientifico)
  return {
    clave,
    nombreComun,
    nombreCientifico,
    sinIdentificar: clave === null || esSinIdentificar({ nombreComun, nombreCientifico }),
    arboles: ejemplares,
    estadisticas: estadisticasDeEspecie(ejemplares),
    ficha: detalle?.ficha_especie ?? null,
    foto: url === null && miniaturaUrl === null ? null : { url, miniaturaUrl },
    codigoDeFoto: propia ? null : (conFoto?.codigo ?? null),
  }
}
