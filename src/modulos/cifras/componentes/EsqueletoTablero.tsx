// Esqueleto del tablero mientras cargan los datos: tiene la forma de lo que viene (los indicadores
// de arriba y las tarjetas de los gráficos) y ningún número. La frase se anuncia; el dibujo no.
import {
  CANTIDAD_INDICADORES_TABLERO,
  TARJETAS_ESQUELETO_TABLERO,
  TEXTOS_TABLERO,
} from '@/config/tablero'

const piezas = (cantidad: number) => Array.from({ length: cantidad }, (_, indice) => indice)

export function EsqueletoTablero() {
  return (
    <div className="esqueleto-tablero" role="status" aria-busy="true">
      <span className="solo-lectores">{TEXTOS_TABLERO.carga}</span>
      <div className="tablero-kpis" aria-hidden="true">
        {piezas(CANTIDAD_INDICADORES_TABLERO).map((indicador) => (
          <span key={indicador} className="esqueleto-tablero__indicador" />
        ))}
      </div>
      <div className="esqueleto-tablero__tarjetas" aria-hidden="true">
        {piezas(TARJETAS_ESQUELETO_TABLERO).map((tarjeta) => (
          <span key={tarjeta} className="esqueleto-tablero__tarjeta" />
        ))}
      </div>
    </div>
  )
}
