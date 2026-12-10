// El conteo de la especie de la cartilla, desde /conteos: las filas de esa especie sumadas en todo el campus.
// Solo suma filas del endpoint, no recuenta árboles. Función pura.
import { conteoDeEspecie, type Conteo } from '@/compartido/conteos'
import type { EstadoConteosDelCampus } from '@/compartido/useConteosDelCampus'

export type EstadoConteosDeEspecie =
  | { estado: 'cargando' }
  // `conteo` es null si /conteos no trae ninguna fila de la especie (o si el árbol no tiene nombre)
  | { estado: 'listo'; conteo: Conteo | null }
  | { estado: 'error' }

export function estadoConteosDeEspecie(
  conteos: EstadoConteosDelCampus,
  clave: string | null,
): EstadoConteosDeEspecie {
  if (conteos.estado === 'cargando') return { estado: 'cargando' }
  if (conteos.estado === 'error') return { estado: 'error' }
  return { estado: 'listo', conteo: clave === null ? null : conteoDeEspecie(conteos.filas, clave) }
}
