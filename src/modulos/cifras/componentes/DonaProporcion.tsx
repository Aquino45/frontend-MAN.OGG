// Dona de vivos y muertos, en SVG propio. Los muertos llevan rayas además de otro color, y la leyenda
// escribe cantidades y porcentajes.
import { useId } from 'react'
import { TEXTOS_BLOQUES_CIFRAS } from '@/config/tablero'
import { porcentajesDeProporcion } from '../lib/graficos'
import { formatearEntero } from '../lib/formatos'

interface Proporcion {
  vivos: number
  muertos: number
}

// Con este radio la circunferencia mide 100: cada arco se escribe directo en porcentaje
const RADIO = 15.915
const CENTRO = 21
const COMPLETO = 100
// El arco empieza arriba (en SVG, el 0 está a la derecha)
const INICIO = 25
const TRAMA = 2

export function DonaProporcion({ vivos, muertos }: Proporcion) {
  const idTrama = `trama-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`
  const parte = porcentajesDeProporcion(vivos, muertos)
  const arco = (porcentaje: number, desde: number) => ({
    cx: CENTRO,
    cy: CENTRO,
    r: RADIO,
    strokeDasharray: `${porcentaje} ${COMPLETO - porcentaje}`,
    strokeDashoffset: INICIO - desde,
  })
  return (
    <svg
      className="cifras-dona"
      viewBox={`0 0 ${CENTRO * 2} ${CENTRO * 2}`}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern
          id={idTrama}
          width={TRAMA}
          height={TRAMA}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect className="cifras-dona__trama-fondo" width={TRAMA} height={TRAMA} />
          <rect className="cifras-dona__trama-raya" width={TRAMA * 0.6} height={TRAMA} />
        </pattern>
      </defs>
      <circle className="cifras-dona__arco cifras-dona__arco--vivos" {...arco(parte.vivos, 0)} />
      <circle
        className="cifras-dona__arco cifras-dona__arco--muertos"
        stroke={`url(#${idTrama})`}
        {...arco(parte.muertos, parte.vivos)}
      />
    </svg>
  )
}

// Leyenda de vivos y muertos: la muestra de color o trama con su palabra, y las cifras si se piden
export function LeyendaVivosMuertos({ cifras }: { cifras?: Proporcion }) {
  const textos = TEXTOS_BLOQUES_CIFRAS.proporcion
  const parte = cifras && porcentajesDeProporcion(cifras.vivos, cifras.muertos)
  return (
    <ul className="cifras-leyenda" aria-label={TEXTOS_BLOQUES_CIFRAS.leyenda}>
      {(['vivos', 'muertos'] as const).map((estado) => (
        <li key={estado} className="cifras-leyenda__item">
          <span
            className={`cifras-leyenda__muestra cifras-grafico__tramo--${estado}`}
            aria-hidden="true"
          />
          {cifras && parte
            ? textos.leyenda
                .replace('{estado}', textos[estado])
                .replace('{n}', formatearEntero(cifras[estado]))
                .replace('{porcentaje}', String(parte[estado]))
            : textos[estado]}
        </li>
      ))}
    </ul>
  )
}
