import type { CSSProperties } from 'react'
import { SECTOR_VARIABLE_COLOR, TEXTOS_DESTACADO, TEXTOS_MAPA } from '@/config/constantes'
import { variableColorDeSector } from '../lib/colorSector'
import type { SectorDeLeyenda } from '../lib/leyendaSectores'
import { IconoEstrella } from './IconoEstrella'

interface PropsLeyendaMapa {
  // Los sectores del mapa, cada uno con su color (el mismo del mapa)
  sectores?: readonly SectorDeLeyenda[]
  hayProvisionales: boolean
  // El sector abierto tiene árboles destacados
  hayDestacados: boolean
}

const SIN_SECTORES: readonly SectorDeLeyenda[] = []

// Leyenda del mapa: el color de cada sector y su nombre; la nota de límites provisionales sale solo si algún
// sector lo es, y la de la estrella solo cuando el sector abierto tiene destacados.
export function LeyendaMapa({
  sectores = SIN_SECTORES,
  hayProvisionales,
  hayDestacados,
}: PropsLeyendaMapa) {
  if (sectores.length === 0 && !hayProvisionales && !hayDestacados) return null
  return (
    <div className="leyenda-mapa-grupo">
      {sectores.length > 0 && (
        <div className="leyenda-sectores" role="group" aria-label={TEXTOS_MAPA.leyendaSectores}>
          {sectores.map((sector) => (
            <span key={sector.id} className="leyenda-sectores__item">
              <span
                className={`leyenda-mapa__color${sector.provisional ? ' leyenda-mapa__color--provisional' : ''}`}
                style={
                  { [SECTOR_VARIABLE_COLOR]: variableColorDeSector(sector.id) } as CSSProperties
                }
                aria-hidden="true"
              />
              {sector.nombre}
            </span>
          ))}
        </div>
      )}
      {hayProvisionales && (
        <p className="leyenda-mapa">
          <svg
            className="leyenda-mapa__muestra"
            viewBox="0 0 32 12"
            aria-hidden="true"
            focusable="false"
          >
            <line x1="1" y1="6" x2="31" y2="6" />
          </svg>
          {TEXTOS_MAPA.limitesProvisionales}
        </p>
      )}
      {hayDestacados && (
        <p className="leyenda-mapa leyenda-mapa--destacado">
          <IconoEstrella className="leyenda-mapa__estrella" />
          {TEXTOS_DESTACADO.leyenda}
        </p>
      )}
    </div>
  )
}
