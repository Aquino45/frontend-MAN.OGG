// Pide lo que necesita la cartilla de una especie y expone su estado, con reintento: los árboles de todos los
// sectores (con la caché del campus, de donde salen los números) y el detalle del árbol pedido (de donde salen la
// ficha y la foto completa). Si el detalle falla o no existe, la cartilla se arma igual sin ficha ni foto grande.
import { useMemo } from 'react'
import { useArbolesDelCampus } from '@/compartido/useArbolesDelCampus'
import { useSectoresDelCampus } from '@/compartido/useSectoresDelCampus'
import { datosDeEspecie, type DatosEspecie } from '../lib/datosDeEspecie'
import { useArbol } from './useArbol'

export type EstadoEspecie =
  | { estado: 'cargando' }
  | { estado: 'listo'; especie: DatosEspecie }
  | { estado: 'noEncontrado' }
  | { estado: 'error'; error: Error }

export function useEspecie(codigo: string): EstadoEspecie & { reintentar: () => void } {
  const sectores = useSectoresDelCampus()
  const arboles = useArbolesDelCampus(
    sectores.estado === 'listo' ? sectores.sectores.map((sector) => sector.id) : null,
  )
  const detalle = useArbol(codigo)
  const arbolesListos = arboles.estado === 'listo' ? arboles.arboles : null
  const arbolDelDetalle = detalle.estado === 'listo' ? detalle.arbol : null
  const especie = useMemo(
    () => (arbolesListos === null ? null : datosDeEspecie(arbolesListos, codigo, arbolDelDetalle)),
    [arbolesListos, codigo, arbolDelDetalle],
  )

  const reintentar = () => {
    sectores.reintentar()
    arboles.reintentar()
    detalle.reintentar()
  }

  if (sectores.estado === 'error') return { estado: 'error', error: sectores.error, reintentar }
  if (arboles.estado === 'error') return { estado: 'error', error: arboles.error, reintentar }
  if (arbolesListos === null || detalle.estado === 'cargando') {
    return { estado: 'cargando', reintentar }
  }
  if (especie === null) return { estado: 'noEncontrado', reintentar }
  return { estado: 'listo', especie, reintentar }
}
