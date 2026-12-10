// Al cerrar la cartilla, devuelve el foco al punto o a la tarjeta de especie desde donde se abrió.
import { useCallback, useEffect, useRef } from 'react'

const CLASE_TARJETA = 'tarjeta-especie'
const CLASE_PUNTO = 'punto-arbol'

// Los puntos del mapa son elementos SVG y las tarjetas de la lista, HTML: los dos se pueden enfocar.
type Enfocable = Element & HTMLOrSVGElement

interface Origen {
  codigo: string
  elemento: Enfocable | null
}

function esEnfocable(elemento: Element | null): elemento is Enfocable {
  return elemento !== null && 'focus' in elemento
}

function buscarDestino({ codigo, elemento }: Origen): Enfocable | null {
  if (elemento?.isConnected) return elemento
  // El panel se vuelve a dibujar al cerrar la cartilla: se busca el mismo elemento. La tarjeta se
  // reconoce por su especie y el punto por el código del árbol.
  const escapar = (texto: string) => texto.replace(/["\\]/g, '\\$&')
  const especie = elemento instanceof HTMLElement ? elemento.dataset.especie : undefined
  const selector =
    especie !== undefined && elemento?.classList.contains(CLASE_TARJETA)
      ? `.${CLASE_TARJETA}[data-especie="${escapar(especie)}"]`
      : `.${CLASE_PUNTO}[data-codigo="${escapar(codigo)}"]`
  const destino = document.querySelector(selector)
  return esEnfocable(destino) ? destino : null
}

// Devuelve la función que se llama justo antes de abrir un árbol, para recordar el origen.
export function useRetornoDeFoco(arbolCodigo: string | null): (codigo: string) => void {
  const origen = useRef<Origen | null>(null)
  const habiaArbol = useRef(arbolCodigo !== null)

  const recordarOrigen = useCallback((codigo: string) => {
    const activo = document.activeElement
    origen.current = { codigo, elemento: esEnfocable(activo) ? activo : null }
  }, [])

  useEffect(() => {
    const seCerroUnArbol = habiaArbol.current && arbolCodigo === null
    habiaArbol.current = arbolCodigo !== null
    if (!seCerroUnArbol || origen.current === null) return
    const recordado = origen.current
    origen.current = null
    const cuadro = window.requestAnimationFrame(() => {
      buscarDestino(recordado)?.focus({ preventScroll: true })
    })
    return () => window.cancelAnimationFrame(cuadro)
  }, [arbolCodigo])

  return recordarOrigen
}
