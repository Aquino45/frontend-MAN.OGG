// La vista del mapa (Satélite, Calles o Ilustrado) y la caída del satélite: abre en el satélite si
// existe y, si no muestra nada a tiempo o falla, pasa solo al ilustrado y lo avisa. Elegir una vista a
// mano la intenta de nuevo y quita el aviso. Las calles no caen solas: tienen su propio error.
import { useEffect, useState } from 'react'
import {
  SATELITE_PLAZO_FALLBACK_MS,
  VISTA_MAPA_POR_DEFECTO,
  VISTA_MAPA_RESPALDO,
  type EstadoMapaReal,
  type VistaMapaTipo,
} from '@/config/satelite'

interface VistaDelMapa {
  vista: VistaMapaTipo
  estadoMapaReal: EstadoMapaReal
  // El satélite no cargó y se pasó solo al ilustrado
  satelitePerdido: boolean
  cambiarVista: (nueva: VistaMapaTipo) => void
  alCambiarEstadoMapaReal: (estado: EstadoMapaReal) => void
}

export function useVistaDelMapa(
  vistasDisponibles: readonly VistaMapaTipo[],
  // El plazo corre desde que el mapa se puede ver, no mientras llegan los sectores
  mapaALaVista: boolean,
): VistaDelMapa {
  const [vista, setVista] = useState<VistaMapaTipo>(() =>
    vistasDisponibles.includes(VISTA_MAPA_POR_DEFECTO)
      ? VISTA_MAPA_POR_DEFECTO
      : VISTA_MAPA_RESPALDO,
  )
  const [estadoMapaReal, setEstadoMapaReal] = useState<EstadoMapaReal>('cargando')
  const [satelitePerdido, setSatelitePerdido] = useState(false)

  const esperandoSatelite = vista === 'satelite' && estadoMapaReal === 'cargando' && mapaALaVista
  useEffect(() => {
    if (!esperandoSatelite) return
    const plazo = setTimeout(() => {
      setSatelitePerdido(true)
      setVista(VISTA_MAPA_RESPALDO)
    }, SATELITE_PLAZO_FALLBACK_MS)
    return () => clearTimeout(plazo)
  }, [esperandoSatelite])

  // Cada vez que se cambia de vista, el mapa de calles o satelital empieza a cargar de nuevo
  const cambiarVista = (nueva: VistaMapaTipo) => {
    setEstadoMapaReal('cargando')
    setSatelitePerdido(false)
    setVista(nueva)
  }

  const alCambiarEstadoMapaReal = (estado: EstadoMapaReal) => {
    if (estado === 'fallo' && vista === 'satelite') {
      setSatelitePerdido(true)
      setVista(VISTA_MAPA_RESPALDO)
      return
    }
    setEstadoMapaReal(estado)
  }

  return { vista, estadoMapaReal, satelitePerdido, cambiarVista, alCambiarEstadoMapaReal }
}
