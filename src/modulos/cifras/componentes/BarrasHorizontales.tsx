// Barras horizontales: cada fila escribe su etiqueta y su valor, así no depende del largo ni del color.
import type { ReactNode } from 'react'
import { porcentajeDe } from '../lib/graficos'

export interface FilaBarras {
  clave: string
  etiqueta: string
  // Lo que mide la barra (0 o más); la más grande ocupa todo el ancho
  valor: number
  texto: string
  // El sprite de la especie, cuando la fila es una especie
  icono?: ReactNode
  // Va debajo del ranking, separada y atenuada
  aparte?: boolean
}

export function BarrasHorizontales({ filas }: { filas: readonly FilaBarras[] }) {
  const maximo = Math.max(0, ...filas.map(({ valor }) => valor))
  return (
    <ul className="cifras-grafico">
      {filas.map(({ clave, etiqueta, valor, texto, icono, aparte }) => (
        <li
          key={clave}
          className={`cifras-grafico__fila${aparte ? ' cifras-grafico__fila--aparte' : ''}`}
        >
          <span className="cifras-grafico__etiqueta">
            {icono}
            {etiqueta}
          </span>
          <span className="cifras-grafico__barra">
            <span
              className="cifras-grafico__relleno"
              style={{ inlineSize: porcentajeDe(valor, maximo) }}
            />
          </span>
          <span className="cifras-grafico__valores">{texto}</span>
        </li>
      ))}
    </ul>
  )
}
