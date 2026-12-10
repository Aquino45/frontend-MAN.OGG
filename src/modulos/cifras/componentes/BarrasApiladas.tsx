// Barras apiladas de vivos (lleno) y muertos (rayado). El texto de cada fila dice las cantidades.
import { porcentajeDe } from '../lib/graficos'

export interface FilaApilada {
  clave: string
  etiqueta: string
  vivos: number
  muertos: number
  texto: string
}

export function BarrasApiladas({ filas }: { filas: readonly FilaApilada[] }) {
  const maximo = Math.max(0, ...filas.map(({ vivos, muertos }) => vivos + muertos))
  return (
    <ul className="cifras-grafico">
      {filas.map(({ clave, etiqueta, vivos, muertos, texto }) => (
        <li key={clave} className="cifras-grafico__fila">
          <span className="cifras-grafico__etiqueta">{etiqueta}</span>
          <span className="cifras-grafico__barra">
            <span
              className="cifras-grafico__tramo cifras-grafico__tramo--vivos"
              style={{ inlineSize: porcentajeDe(vivos, maximo) }}
            />
            <span
              className="cifras-grafico__tramo cifras-grafico__tramo--muertos"
              style={{ inlineSize: porcentajeDe(muertos, maximo) }}
            />
          </span>
          <span className="cifras-grafico__valores">{texto}</span>
        </li>
      ))}
    </ul>
  )
}
