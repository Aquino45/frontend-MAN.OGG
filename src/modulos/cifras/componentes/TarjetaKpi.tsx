// Una tarjeta del resumen: su etiqueta, un valor grande, una nota y un mini gráfico.
import type { ReactNode } from 'react'
import { TEXTOS_TABLERO } from '@/config/tablero'

export interface LineaKpi {
  valor: ReactNode
  detalle?: ReactNode
}

interface PropsTarjetaKpi {
  etiqueta: string
  // Muestra el sello «Simulado»
  simulado?: boolean
  lineas: readonly LineaKpi[]
  nota?: ReactNode
  mini?: ReactNode
  clase?: string
}

export function TarjetaKpi({ etiqueta, simulado, lineas, nota, mini, clase }: PropsTarjetaKpi) {
  return (
    <div className={`tablero-kpi${clase ? ` ${clase}` : ''}`} role="group" aria-label={etiqueta}>
      <p className="tablero-kpi__etiqueta">
        <span>{etiqueta}</span>
        {simulado && <span className="tablero-sello">{TEXTOS_TABLERO.kpis.simulado}</span>}
      </p>
      <div className="tablero-kpi__lineas">
        {lineas.map((linea, indice) => (
          <p key={indice} className="tablero-kpi__linea">
            <span className="tablero-kpi__valor">{linea.valor}</span>
            {linea.detalle && <span className="tablero-kpi__detalle">{linea.detalle}</span>}
          </p>
        ))}
      </div>
      {nota && <p className="tablero-kpi__nota">{nota}</p>}
      {mini && <div className="tablero-kpi__mini">{mini}</div>}
    </div>
  )
}
