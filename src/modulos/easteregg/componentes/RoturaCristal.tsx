// La ventana que se rompe: copias decorativas de lo que se ve (árbol, versículo y crédito), recortadas en fragmentos
// poligonales con clip-path, más las grietas en SVG. Todo aria-hidden y sin capturar clics; el movimiento es solo CSS.
import { useState, type CSSProperties } from 'react'
import { EASTER_EGG_VERSICULO } from '@/config/easteregg'
import { TEXTOS_MUSICA, MUSICA_EASTER_EGG } from '@/config/musicaEasterEgg'
import {
  ROTURA_DURACION_MS,
  ROTURA_FRAGMENTOS,
  ROTURA_GRIETAS_MS,
  ROTURA_TOTAL_MS,
} from '@/config/transicionEasterEgg'
import arbolPixelado from '@/assets/arbol-pixelado.gif'
import { generarRotura, type Punto } from '../lib/rotura'

interface PropsRoturaCristal {
  impacto: Punto
  aleatorio: () => number
}

const aPoligono = (puntos: Punto[]) =>
  `polygon(${puntos.map(([x, y]) => `${x}% ${y}%`).join(', ')})`
const aLinea = (puntos: Punto[]) => puntos.map(([x, y]) => `${x},${y}`).join(' ')

export function RoturaCristal({ impacto, aleatorio }: PropsRoturaCristal) {
  const [rotura] = useState(() => generarRotura(ROTURA_FRAGMENTOS, impacto, aleatorio))
  const medidas = {
    '--rotura-duracion': `${ROTURA_DURACION_MS}ms`,
    '--rotura-total': `${ROTURA_TOTAL_MS}ms`,
  } as CSSProperties
  return (
    <div
      className="easteregg__rotura"
      aria-hidden="true"
      data-impacto={`${Math.round(impacto[0])},${Math.round(impacto[1])}`}
      style={medidas}
    >
      {rotura.fragmentos.map((fragmento, indice) => (
        <div
          key={indice}
          className="easteregg__fragmento"
          style={
            {
              '--fragmento-clip': aPoligono(fragmento.puntos),
              '--fragmento-dx': `${fragmento.desplazaVw}vw`,
              '--fragmento-dy': `${fragmento.desplazaVh}vh`,
              '--fragmento-giro': `${fragmento.giroGrados}deg`,
              '--fragmento-retardo': `${ROTURA_GRIETAS_MS + fragmento.retardoMs}ms`,
            } as CSSProperties
          }
        >
          <div className="easteregg__copia">
            <img className="easteregg__imagen" src={arbolPixelado} alt="" />
            <div className="easteregg__versiculo" lang={EASTER_EGG_VERSICULO.idioma}>
              <p className="easteregg__versiculo-texto">{EASTER_EGG_VERSICULO.texto}</p>
              <p className="easteregg__versiculo-cita">
                — {EASTER_EGG_VERSICULO.cita} ({EASTER_EGG_VERSICULO.version})
              </p>
            </div>
            <div className="easteregg__musica">
              <p className="easteregg__credito">
                {TEXTOS_MUSICA.prefijoCredito}
                {MUSICA_EASTER_EGG.titulo}
                {TEXTOS_MUSICA.sufijoCredito}
              </p>
            </div>
          </div>
        </div>
      ))}
      <svg
        className="easteregg__grietas"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        focusable="false"
      >
        {rotura.grietas.map((linea, indice) => (
          <polyline key={indice} className="easteregg__grieta" points={aLinea(linea)} />
        ))}
      </svg>
    </div>
  )
}
