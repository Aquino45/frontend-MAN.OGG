import '../estilos.css'
import { useMemo } from 'react'
import { HorizontePixel } from '@/compartido/motivos/HorizontePixel'
import { useArbolesDelCampus } from '@/compartido/useArbolesDelCampus'
import { useConteosDelCampus } from '@/compartido/useConteosDelCampus'
import { useSectoresDelCampus } from '@/compartido/useSectoresDelCampus'
import { ESPECIES_PRINCIPALES_POR_ZONA } from '@/config/constantes'
import { BloqueEspeciesPorZona } from '../componentes/BloqueEspeciesPorZona'
import { CifrasCenso } from '../componentes/CifrasCenso'
import { FranjaColaboradores } from '../componentes/FranjaColaboradores'
import { FranjaSectores } from '../componentes/FranjaSectores'
import { Portada } from '../componentes/Portada'
import { calcularCifras } from '../lib/cifras'
import { especiesPorZona } from '@/compartido/especiesPorZona'

// Página de Inicio: portada, cifras del censo, mapa de sectores y especies principales por zona.
// Cada bloque maneja su propio estado de carga y de error.
export function VistaInicio() {
  const sectores = useSectoresDelCampus()
  const sectoresListos = sectores.estado === 'listo' ? sectores.sectores : null
  const idsDeSectores = useMemo(
    () => sectoresListos?.map((sector) => sector.properties.id) ?? null,
    [sectoresListos],
  )
  const arboles = useArbolesDelCampus(idsDeSectores)
  const arbolesListos = arboles.estado === 'listo' ? arboles.arboles : null
  // El total de cada sector del mapa sale de /conteos; si falla o carga, el mapa muestra solo los nombres
  const conteos = useConteosDelCampus()

  const cifras = useMemo(
    () => (sectoresListos && arbolesListos ? calcularCifras(sectoresListos, arbolesListos) : null),
    [sectoresListos, arbolesListos],
  )
  const zonas = useMemo(
    () =>
      sectoresListos && arbolesListos
        ? especiesPorZona(arbolesListos, sectoresListos, ESPECIES_PRINCIPALES_POR_ZONA)
        : null,
    [sectoresListos, arbolesListos],
  )

  // Las cifras y las especies necesitan sectores y árboles; el primero que falle define el
  // error y su reintento.
  const estadoCampus =
    sectores.estado === 'error' || arboles.estado === 'error'
      ? 'error'
      : cifras
        ? 'listo'
        : 'cargando'
  const reintentarCampus = sectores.estado === 'error' ? sectores.reintentar : arboles.reintentar

  return (
    <div className="inicio">
      <Portada cantidadSectores={sectoresListos ? sectoresListos.length : null} />
      <HorizontePixel desde="var(--banner-base)" fondo="var(--franja-cifras-fondo)" />
      <CifrasCenso estado={estadoCampus} cifras={cifras} onReintentar={reintentarCampus} />
      <HorizontePixel desde="var(--franja-cifras-fondo)" fondo="var(--franja-contraste-fondo)" />
      <FranjaSectores
        estado={sectores.estado}
        sectores={sectoresListos ?? []}
        filasConteos={conteos.estado === 'listo' ? conteos.filas : null}
        onReintentar={sectores.reintentar}
      />
      <HorizontePixel desde="var(--franja-contraste-fondo)" fondo="var(--color-fondo)" />
      <BloqueEspeciesPorZona
        estado={estadoCampus}
        zonas={zonas ?? []}
        onReintentar={reintentarCampus}
      />
      <FranjaColaboradores />
    </div>
  )
}
