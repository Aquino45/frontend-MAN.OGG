// Las hojas que caen llevadas por el viento detrás del versículo: puro adorno (aria-hidden, sin clics). Cada hoja es
// un SVG pequeño; la caída diagonal y el balanceo son animaciones de CSS (solo transform y opacity) con los tiempos
// de `config/hojasEasterEgg.ts`.
import type { CSSProperties } from 'react'
import { FORMAS_HOJA, HOJAS_EASTER_EGG } from '@/config/hojasEasterEgg'

export function HojasCayendo() {
  return (
    <div className="easteregg__hojas" aria-hidden="true">
      {HOJAS_EASTER_EGG.map((hoja, indice) => (
        <span
          key={indice}
          className={`easteregg__hoja easteregg__hoja--${hoja.tono}`}
          style={
            {
              '--hoja-x': `${hoja.izquierdaPct}%`,
              '--hoja-tamano': `${hoja.tamanoRem}rem`,
              '--hoja-duracion': `${hoja.duracionS}s`,
              '--hoja-retardo': `${hoja.retardoS}s`,
              '--hoja-deriva': `${hoja.derivaVw}vw`,
              '--hoja-balanceo': `${hoja.balanceoRem}rem`,
              '--hoja-giro': `${hoja.giroGrados}deg`,
            } as CSSProperties
          }
        >
          <svg className="easteregg__hoja-forma" viewBox="0 0 24 24" focusable="false">
            <path d={FORMAS_HOJA[hoja.forma]} fill="currentColor" />
          </svg>
        </span>
      ))}
    </div>
  )
}
