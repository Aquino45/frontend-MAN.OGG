// Esqueleto del mapa mientras carga: la silueta de los sectores (los contornos del mapa ilustrado,
// en un tono tenue) con un brillo que la recorre y la frase de carga a la vista. Si todavía no se
// conoce ninguna silueta, un marco neutro con el mismo brillo. Con «reducir movimiento», la forma
// quieta y el texto. No pide datos.
import { useId, type CSSProperties } from 'react'
import { usePideMenosMovimiento } from '@/compartido/usePideMenosMovimiento'
import type { FaseDeCarga } from '../hooks/useCargaSinParpadeo'
import type { SiluetaMapa } from '../lib/siluetaSectores'
import { VARIABLES_DE_CARGA } from '../lib/variablesDeCarga'

interface PropsEsqueletoMapa {
  // Frase de carga: se ve y se anuncia
  etiqueta: string
  // Contornos de los sectores, o null si aún no se conoce ninguno
  silueta: SiluetaMapa | null
  fase: Exclude<FaseDeCarga, 'contenido'>
  className?: string
}

export function EsqueletoMapa({ etiqueta, silueta, fase, className }: PropsEsqueletoMapa) {
  const pideMenosMovimiento = usePideMenosMovimiento()
  const idBase = useId()
  const idRecorte = `${idBase}-recorte`
  const idBrillo = `${idBase}-brillo`
  return (
    <div
      className={['esqueleto-mapa', className].filter(Boolean).join(' ')}
      data-fase={fase}
      aria-hidden={fase !== 'esqueleto' || undefined}
      style={VARIABLES_DE_CARGA as CSSProperties}
    >
      {silueta ? (
        <svg
          className="esqueleto-mapa__silueta"
          viewBox={`0 0 ${silueta.ancho} ${silueta.alto}`}
          aria-hidden="true"
          focusable="false"
        >
          {silueta.trazados.map((trazado, indice) => (
            <path key={indice} className="esqueleto-mapa__sector" d={trazado} />
          ))}
          {!pideMenosMovimiento && (
            <>
              <defs>
                <clipPath id={idRecorte}>
                  {silueta.trazados.map((trazado, indice) => (
                    <path key={indice} d={trazado} />
                  ))}
                </clipPath>
                <linearGradient id={idBrillo}>
                  <stop className="esqueleto-mapa__brillo-borde" offset="0.3" />
                  <stop className="esqueleto-mapa__brillo-centro" offset="0.5" />
                  <stop className="esqueleto-mapa__brillo-borde" offset="0.7" />
                </linearGradient>
              </defs>
              <g clipPath={`url(#${idRecorte})`}>
                <rect
                  className="esqueleto-mapa__brillo"
                  width={silueta.ancho}
                  height={silueta.alto}
                  fill={`url(#${idBrillo})`}
                />
              </g>
            </>
          )}
        </svg>
      ) : (
        <div className="esqueleto-mapa__marco" aria-hidden="true">
          {!pideMenosMovimiento && <span className="esqueleto-mapa__brillo" />}
        </div>
      )}
      {/* Durante la espera el esqueleto solo reserva su lugar: todavía no hay nada que anunciar */}
      {fase !== 'espera' && (
        <p className="esqueleto-mapa__texto" role="status">
          {etiqueta}
        </p>
      )}
    </div>
  )
}
