// El árbol pixelado centrado sobre el fondo oscuro, sin ocupar toda la pantalla. Con el versículo en texto, sin botones y sin conversación: se cierra
// solo (lo hace `EasterEgg`) o con Escape. Con «reducir movimiento» queda en su primer cuadro.
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { EASTER_EGG, EASTER_EGG_VERSICULO } from '@/config/easteregg'
import { usePideMenosMovimiento } from '@/compartido/usePideMenosMovimiento'
import arbolPixelado from '@/assets/arbol-pixelado.gif'
// La fuente del versículo, solo los 2 pesos que se usan; la descarga el navegador cuando el easter egg la usa
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import { FUNDIDO_REDUCIDO_MS, MUSICA_FADE_MS } from '@/config/transicionEasterEgg'
import type { SalidaEasterEgg } from '../hooks/useSalidaEasterEgg'
import { HojasCayendo } from './HojasCayendo'
import { MusicaYoutube } from './MusicaYoutube'
import { RoturaCristal } from './RoturaCristal'

// Dibuja el primer cuadro del GIF en un lienzo; si no se puede, se usa la imagen tal cual
function useCuadroQuieto(activo: boolean) {
  const refLienzo = useRef<HTMLCanvasElement>(null)
  const [dibujado, setDibujado] = useState(false)
  useEffect(() => {
    const lienzo = refLienzo.current
    if (!activo || !lienzo) return
    const contexto = lienzo.getContext?.(EASTER_EGG.contexto2d)
    if (!contexto) return
    const imagen = new Image()
    imagen.onload = () => {
      lienzo.width = imagen.naturalWidth
      lienzo.height = imagen.naturalHeight
      contexto.drawImage(imagen, 0, 0)
      setDibujado(true)
    }
    imagen.src = arbolPixelado
  }, [activo])
  return { refLienzo, dibujado }
}

// Las medidas salen de la constante; el CSS las lee de estas variables
const MEDIDAS = {
  '--easteregg-alto-max': `${EASTER_EGG.alturaMaximaVh}vh`,
  '--easteregg-ancho-max': `${EASTER_EGG.anchoMaximoVw}vw`,
} as CSSProperties

interface PropsPantallaArbolPixelado {
  // Si ya empezó la salida (ventana que se rompe o fundido); null mientras se muestra
  salida: SalidaEasterEgg | null
  aleatorio: () => number
}

const clasesDeLaCapa = (salida: SalidaEasterEgg | null) =>
  [
    'easteregg',
    salida?.tipo === 'rotura' && 'easteregg--saliendo',
    salida?.tipo === 'fundido' && 'easteregg--fundido',
  ]
    .filter(Boolean)
    .join(' ')

// El fade de la música nunca dura más que la transición
const duracionDeLaSalida = (salida: SalidaEasterEgg) =>
  salida.tipo === 'fundido' ? FUNDIDO_REDUCIDO_MS : MUSICA_FADE_MS

export function PantallaArbolPixelado({ salida, aleatorio }: PropsPantallaArbolPixelado) {
  const quieto = usePideMenosMovimiento()
  const { refLienzo, dibujado } = useCuadroQuieto(quieto)
  const refCapa = useRef<HTMLDivElement>(null)

  // El foco pasa a la capa para que el teclado no ande por la página que quedó debajo
  useEffect(() => refCapa.current?.focus(), [])

  const medidas = {
    ...MEDIDAS,
    '--fundido-duracion': `${FUNDIDO_REDUCIDO_MS}ms`,
  } as CSSProperties
  return (
    <div
      ref={refCapa}
      className={clasesDeLaCapa(salida)}
      // Al salir ya no es un diálogo: es decoración que no bloquea nada
      {...(salida
        ? { 'aria-hidden': true }
        : { role: 'dialog', 'aria-modal': true, 'aria-label': EASTER_EGG.descripcion })}
      data-movimiento={quieto ? 'reducido' : 'normal'}
      style={medidas}
      tabIndex={-1}
    >
      {quieto && <canvas ref={refLienzo} className="easteregg__imagen" hidden={!dibujado} />}
      {(!quieto || !dibujado) && <img className="easteregg__imagen" src={arbolPixelado} alt="" />}
      {!quieto && <HojasCayendo />}
      <div
        className="easteregg__versiculo"
        role="status"
        aria-live="polite"
        lang={EASTER_EGG_VERSICULO.idioma}
      >
        <p className="easteregg__versiculo-texto">{EASTER_EGG_VERSICULO.texto}</p>
        <p className="easteregg__versiculo-cita">
          — {EASTER_EGG_VERSICULO.cita} ({EASTER_EGG_VERSICULO.version})
        </p>
      </div>
      <MusicaYoutube
        manual={quieto}
        fadeMs={salida ? Math.min(MUSICA_FADE_MS, duracionDeLaSalida(salida)) : null}
      />
      {salida?.tipo === 'rotura' && (
        <RoturaCristal impacto={salida.impacto} aleatorio={aleatorio} />
      )}
    </div>
  )
}
