import '../estilos.css'
import { useMemo } from 'react'
import { HorizontePixel } from '@/compartido/motivos/HorizontePixel'
import { useArbolesDelCampus } from '@/compartido/useArbolesDelCampus'
import { useSectoresDelCampus } from '@/compartido/useSectoresDelCampus'
import { ESPECIES_PRINCIPALES_POR_ZONA } from '@/config/constantes'
import { BloqueEspeciesPorZona } from '../componentes/BloqueEspeciesPorZona'
import { CifrasCenso } from '../componentes/CifrasCenso'
import { FranjaSectores } from '../componentes/FranjaSectores'
import { Portada } from '../componentes/Portada'
import { calcularCifras, conteoPorSector } from '../lib/cifras'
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

  const conteos = useMemo(
    () => (arbolesListos ? conteoPorSector(arbolesListos) : null),
    [arbolesListos],
  )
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
      <Portada
        cantidadSectores={sectoresListos ? sectoresListos.length : null}
        arboles={
          cifras ? { deCampo: cifras.arbolesDeCampo, deEjemplo: cifras.arbolesDeEjemplo } : null
        }
      />
      <HorizontePixel desde="var(--banner-base)" fondo="var(--franja-cifras-fondo)" />
      <CifrasCenso estado={estadoCampus} cifras={cifras} onReintentar={reintentarCampus} />
      <HorizontePixel desde="var(--franja-cifras-fondo)" fondo="var(--franja-contraste-fondo)" />
      <FranjaSectores
        estado={sectores.estado}
        sectores={sectoresListos ?? []}
        conteos={conteos}
        onReintentar={sectores.reintentar}
      />
      <HorizontePixel desde="var(--franja-contraste-fondo)" fondo="var(--color-fondo)" />
      <BloqueEspeciesPorZona
        estado={estadoCampus}
        zonas={zonas ?? []}
        onReintentar={reintentarCampus}
      />
    </div>
  )
}
