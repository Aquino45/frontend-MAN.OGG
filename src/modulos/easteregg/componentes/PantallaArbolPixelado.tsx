// El árbol pixelado centrado sobre el fondo oscuro, sin ocupar toda la pantalla. Sin texto, sin botones y sin conversación: se cierra
// solo (lo hace `EasterEgg`) o con Escape. Con «reducir movimiento» queda en su primer cuadro.
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { EASTER_EGG } from '@/config/easteregg'
import { usePideMenosMovimiento } from '@/compartido/usePideMenosMovimiento'
import arbolPixelado from '@/assets/arbol-pixelado.gif'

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

export function PantallaArbolPixelado() {
  const quieto = usePideMenosMovimiento()
  const { refLienzo, dibujado } = useCuadroQuieto(quieto)
  const refCapa = useRef<HTMLDivElement>(null)

  // El foco pasa a la capa para que el teclado no ande por la página que quedó debajo
  useEffect(() => refCapa.current?.focus(), [])

  return (
    <div
      ref={refCapa}
      className="easteregg"
      role="dialog"
      aria-modal="true"
      aria-label={EASTER_EGG.descripcion}
      data-movimiento={quieto ? 'reducido' : 'normal'}
      style={MEDIDAS}
      tabIndex={-1}
    >
      {quieto && <canvas ref={refLienzo} className="easteregg__imagen" hidden={!dibujado} />}
      {(!quieto || !dibujado) && <img className="easteregg__imagen" src={arbolPixelado} alt="" />}
    </div>
  )
}
