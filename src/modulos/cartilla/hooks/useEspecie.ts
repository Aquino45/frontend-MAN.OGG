// Pide lo que necesita la cartilla de una especie y expone su estado, con reintento: los conteos de /conteos (de donde
// salen los ejemplares y las líneas de vivos y muertos), los árboles de todos los
// sectores (con la caché del campus, de donde salen los números) y el detalle del árbol pedido (de donde salen la
// ficha y la foto; si ese árbol no tiene, la grande se pide a otro de la especie). Si el detalle falla o no existe, la cartilla se arma igual sin ficha ni foto grande.
import { useMemo } from 'react'
import { useArbolesDelCampus } from '@/compartido/useArbolesDelCampus'
import { useConteosDelCampus } from '@/compartido/useConteosDelCampus'
import { useSectoresDelCampus } from '@/compartido/useSectoresDelCampus'
import { estadoConteosDeEspecie, type EstadoConteosDeEspecie } from '../lib/conteosDeEspecie'
import { datosDeEspecie, type DatosEspecie } from '../lib/datosDeEspecie'
import { useArbol } from './useArbol'
import { useFotoCompleta } from './useFotoCompleta'

export type EstadoEspecie =
  | { estado: 'cargando' }
  // `conteos` (de /conteos) va aparte: si fallan, la cartilla se ve igual y solo ese bloque dice el error
  | {
      estado: 'listo'
      especie: DatosEspecie
      conteos: EstadoConteosDeEspecie
      reintentarConteos: () => void
    }
  | { estado: 'noEncontrado' }
  | { estado: 'error'; error: Error }

export function useEspecie(codigo: string): EstadoEspecie & { reintentar: () => void } {
  const sectores = useSectoresDelCampus()
  const arboles = useArbolesDelCampus(
    sectores.estado === 'listo' ? sectores.sectores.map((sector) => sector.id) : null,
  )
  const detalle = useArbol(codigo)
  const conteos = useConteosDelCampus()
  const arbolesListos = arboles.estado === 'listo' ? arboles.arboles : null
  const arbolDelDetalle = detalle.estado === 'listo' ? detalle.arbol : null
  const especie = useMemo(
    () => (arbolesListos === null ? null : datosDeEspecie(arbolesListos, codigo, arbolDelDetalle)),
    [arbolesListos, codigo, arbolDelDetalle],
  )
  const fotoPrestada = useFotoCompleta(especie?.codigoDeFoto ?? null)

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
  return {
    estado: 'listo',
    especie:
      fotoPrestada === null || especie.foto === null
        ? especie
        : { ...especie, foto: { ...especie.foto, url: fotoPrestada } },
    conteos: estadoConteosDeEspecie(conteos, especie.clave),
    reintentarConteos: conteos.reintentar,
    reintentar,
  }
}
