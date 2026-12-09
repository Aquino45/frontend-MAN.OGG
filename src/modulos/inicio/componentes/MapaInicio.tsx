import { useMemo, type CSSProperties } from 'react'
import { Link } from 'react-router'
import type { SectorFeature } from '@/api/cliente'
import { useEnlaceConTransicion } from '@/compartido/useEnlaceConTransicion'
import { useVisibleUnaVez } from '@/compartido/useVisibleUnaVez'
import {
  MAPA_INICIO_INTERLINEA_EM,
  MAPA_INICIO_SUBIDA_POR_LINEA_EM,
  PARAMETROS_URL,
  RUTAS,
  TEXTOS_MAPA,
} from '@/config/constantes'
import { nombreAccesibleSector, proyectarSectores, textoTotalArboles } from '@/modulos/mapa'

interface PropsMapaInicio {
  sectores: readonly SectorFeature[]
}

function enlaceDelSector(sectorId: number): string {
  const consulta = new URLSearchParams({ [PARAMETROS_URL.sector]: String(sectorId) })
  return `${RUTAS.mapa}?${consulta.toString()}`
}

// Mapa compacto de los sectores: cada uno es un enlace a /mapa?sector=<id>.
// Las formas van primero y los textos encima de todas, para que ningún sector tape un rótulo.
export function MapaInicio({ sectores }: PropsMapaInicio) {
  const conTransicion = useEnlaceConTransicion()
  const [anclar, dibujado] = useVisibleUnaVez<SVGSVGElement>()
  const proyeccion = useMemo(() => proyectarSectores(sectores), [sectores])

  return (
    <svg
      ref={anclar}
      className="inicio-mapa"
      data-dibujado={dibujado}
      viewBox={`0 0 ${proyeccion.ancho} ${proyeccion.alto}`}
      style={{ aspectRatio: `${proyeccion.ancho} / ${proyeccion.alto}` }}
      role="group"
      aria-label={TEXTOS_MAPA.tituloRegion}
    >
      {proyeccion.sectores.map((proyectado, indice) => {
        const { properties } = sectores[indice]
        const clases = ['inicio-sector', properties.provisional && 'inicio-sector--provisional']
          .filter(Boolean)
          .join(' ')
        return (
          <Link
            key={proyectado.id}
            className={clases}
            to={enlaceDelSector(proyectado.id)}
            onClick={conTransicion}
            aria-label={nombreAccesibleSector(properties)}
            style={{ '--indice': indice } as CSSProperties}
          >
            <path className="inicio-sector__forma" d={proyectado.trazado} />
          </Link>
        )
      })}
      <g className="inicio-mapa__textos" aria-hidden="true">
        {proyeccion.sectores.map((proyectado, indice) => {
          const { properties } = sectores[indice]
          const lineas = [textoTotalArboles(properties.total_arboles)]
          return (
            <text
              key={proyectado.id}
              className="inicio-sector__texto"
              x={proyectado.etiqueta.x}
              y={proyectado.etiqueta.y}
            >
              <tspan
                className="inicio-sector__nombre"
                dy={`${-MAPA_INICIO_SUBIDA_POR_LINEA_EM * lineas.length}em`}
              >
                {properties.nombre}
              </tspan>
              {lineas.map((linea) => (
                <tspan
                  key={linea}
                  className="inicio-sector__conteo"
                  x={proyectado.etiqueta.x}
                  dy={`${MAPA_INICIO_INTERLINEA_EM}em`}
                >
                  {linea}
                </tspan>
              ))}
            </text>
          )
        })}
      </g>
    </svg>
  )
}
