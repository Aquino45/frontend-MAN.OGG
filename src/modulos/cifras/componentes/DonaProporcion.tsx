// Dona de vivos, muertos y en revisión, en SVG propio. Los muertos llevan rayas y los en revisión
// puntos, además de otro color, y la leyenda escribe cantidades y porcentajes.
import { useId } from 'react'
import { TEXTOS_BLOQUES_CIFRAS } from '@/config/tablero'
import { porcentajesDeProporcion } from '../lib/graficos'
import { formatearEntero } from '../lib/formatos'

interface Proporcion {
  vivos: number
  muertos: number
  enRevision?: number
}

// Con este radio la circunferencia mide 100: cada arco se escribe directo en porcentaje
const RADIO = 15.915
const CENTRO = 21
const COMPLETO = 100
// El arco empieza arriba (en SVG, el 0 está a la derecha)
const INICIO = 25
const TRAMA = 2
const ESTADOS = ['vivos', 'muertos', 'enRevision'] as const
// Nombre de cada estado en las clases del CSS
const CLASE = { vivos: 'vivos', muertos: 'muertos', enRevision: 'revision' } as const

export function DonaProporcion({ vivos, muertos, enRevision = 0 }: Proporcion) {
  const id = useId().replace(/[^a-zA-Z0-9-]/g, '')
  const idTrama = `trama-${id}`
  const idPuntos = `puntos-${id}`
  const parte = porcentajesDeProporcion(vivos, muertos, enRevision)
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
        <pattern id={idPuntos} width={TRAMA} height={TRAMA} patternUnits="userSpaceOnUse">
          <rect className="cifras-dona__trama-fondo" width={TRAMA} height={TRAMA} />
          <circle className="cifras-dona__punto" cx={TRAMA / 2} cy={TRAMA / 2} r={TRAMA * 0.42} />
        </pattern>
      </defs>
      <circle className="cifras-dona__arco cifras-dona__arco--vivos" {...arco(parte.vivos, 0)} />
      <circle
        className="cifras-dona__arco cifras-dona__arco--muertos"
        stroke={`url(#${idTrama})`}
        {...arco(parte.muertos, parte.vivos)}
      />
      <circle
        className="cifras-dona__arco cifras-dona__arco--revision"
        stroke={`url(#${idPuntos})`}
        {...arco(parte.enRevision, parte.vivos + parte.muertos)}
      />
    </svg>
  )
}

// Leyenda de los estados: la muestra de color o trama con su palabra, y las cifras si se piden. «En
// revisión» solo sale cuando se le pasa su cifra.
export function LeyendaEstados({ cifras }: { cifras?: Proporcion }) {
  const textos = TEXTOS_BLOQUES_CIFRAS.proporcion
  const parte = cifras && porcentajesDeProporcion(cifras.vivos, cifras.muertos, cifras.enRevision)
  const estados = ESTADOS.filter(
    (estado) => estado !== 'enRevision' || cifras?.[estado] !== undefined,
  )
  return (
    <ul className="cifras-leyenda" aria-label={TEXTOS_BLOQUES_CIFRAS.leyenda}>
      {estados.map((estado) => (
        <li key={estado} className="cifras-leyenda__item">
          <span
            className={`cifras-leyenda__muestra cifras-grafico__tramo--${CLASE[estado]}`}
            aria-hidden="true"
          />
          {cifras && parte
            ? textos.leyenda
                .replace('{estado}', textos[estado])
                .replace('{n}', formatearEntero(cifras[estado] ?? 0))
                .replace('{porcentaje}', String(parte[estado]))
            : textos[estado]}
        </li>
      ))}
    </ul>
  )
}
