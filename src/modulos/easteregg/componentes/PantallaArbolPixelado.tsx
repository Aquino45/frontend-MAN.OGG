// El árbol pixelado a pantalla completa. Sin texto, sin botones y sin conversación: se sale
// recargando la página. Con «reducir movimiento» queda en su primer cuadro.
import { useEffect, useRef, useState } from 'react'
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
      tabIndex={-1}
    >
      {quieto && <canvas ref={refLienzo} className="easteregg__imagen" hidden={!dibujado} />}
      {(!quieto || !dibujado) && <img className="easteregg__imagen" src={arbolPixelado} alt="" />}
    </div>
  )
}
