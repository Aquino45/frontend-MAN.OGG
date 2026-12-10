// Altura por especie: una línea del mínimo al máximo y un punto en el promedio, sobre una escala
// común que empieza en 0. El texto de la fila dice las tres medidas.
import type { ReactNode } from 'react'
import { porcentajeDe } from '../lib/graficos'

export interface FilaRango {
  clave: string
  etiqueta: string
  minimo: number | null
  promedio: number | null
  maximo: number | null
  texto: string
  icono?: ReactNode
}

interface PropsRangoAltura {
  filas: readonly FilaRango[]
  // Las filas que fijan la escala, si no son solo las que se dibujan
  escala?: readonly FilaRango[]
}

export function RangoAltura({ filas, escala = filas }: PropsRangoAltura) {
  const tope = Math.max(0, ...escala.map(({ maximo }) => maximo ?? 0))
  return (
    <ul className="cifras-grafico">
      {filas.map(({ clave, etiqueta, minimo, promedio, maximo, texto, icono }) => (
        <li key={clave} className="cifras-grafico__fila">
          <span className="cifras-grafico__etiqueta">
            {icono}
            {etiqueta}
          </span>
          <span className="cifras-rango">
            {promedio !== null && (
              <>
                <span
                  className="cifras-rango__linea"
                  style={{
                    insetInlineStart: porcentajeDe(minimo ?? promedio, tope),
                    inlineSize: porcentajeDe((maximo ?? promedio) - (minimo ?? promedio), tope),
                  }}
                />
                <span
                  className="cifras-rango__punto"
                  style={{ insetInlineStart: porcentajeDe(promedio, tope) }}
                />
              </>
            )}
          </span>
          <span className="cifras-grafico__valores">{texto}</span>
        </li>
      ))}
    </ul>
  )
}
