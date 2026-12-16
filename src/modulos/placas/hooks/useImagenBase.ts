// Carga la imagen de madera sobre la que se dibuja cada placa.
import { useEffect, useState } from 'react'
import urlBase from '../recursos/placa-base.jpg'

export type EstadoImagenBase =
  { estado: 'cargando' } | { estado: 'error' } | { estado: 'listo'; imagen: HTMLImageElement }

export function useImagenBase(): EstadoImagenBase {
  const [resultado, setResultado] = useState<EstadoImagenBase>({ estado: 'cargando' })

  useEffect(() => {
    let vigente = true
    const imagen = new Image()
    imagen.onload = () => vigente && setResultado({ estado: 'listo', imagen })
    imagen.onerror = () => vigente && setResultado({ estado: 'error' })
    imagen.src = urlBase
    return () => {
      vigente = false
    }
  }, [])

  return resultado
}
