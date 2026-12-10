// Recorte de un gráfico largo: muestra las primeras filas y un botón para ver todas o volver. Es el
// mismo botón en los dos estados, así no pierde el foco.
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ESPECIES_VISIBLES_CIFRAS, TEXTOS_BLOQUES_CIFRAS } from '@/config/tablero'

export function useRecorte<Fila>(filas: readonly Fila[]) {
  const idDibujo = useId()
  const [expandido, setExpandido] = useState(false)
  const refBoton = useRef<HTMLButtonElement>(null)
  // Dónde estaba el botón en la pantalla antes de colapsar
  const alturaAntes = useRef<number | null>(null)
  const recortable = filas.length > ESPECIES_VISIBLES_CIFRAS
  const visibles = recortable && !expandido ? filas.slice(0, ESPECIES_VISIBLES_CIFRAS) : filas
  const textos = TEXTOS_BLOQUES_CIFRAS.recorte

  const alternar = () => {
    // Al colapsar desaparecen filas de encima del botón: se anota su sitio para devolverlo ahí
    if (expandido) alturaAntes.current = refBoton.current?.getBoundingClientRect().top ?? null
    setExpandido(!expandido)
  }

  useLayoutEffect(() => {
    const antes = alturaAntes.current
    const boton = refBoton.current
    alturaAntes.current = null
    if (antes === null || !boton) return
    const corrimiento = boton.getBoundingClientRect().top - antes
    if (corrimiento !== 0) window.scrollBy({ top: corrimiento, behavior: 'instant' })
  }, [expandido])

  const boton: ReactNode = recortable ? (
    <button
      ref={refBoton}
      type="button"
      className="cifras-recorte"
      aria-expanded={expandido}
      aria-controls={idDibujo}
      onClick={alternar}
    >
      {expandido
        ? textos.verMenos.replace('{n}', String(ESPECIES_VISIBLES_CIFRAS))
        : textos.verTodas.replace('{n}', String(filas.length))}
    </button>
  ) : null

  // Para el texto alternativo: cuántas se ven, si no son todas
  const aviso =
    visibles.length < filas.length
      ? ` ${textos.alternativa.replace('{visibles}', String(visibles.length)).replace('{n}', String(filas.length))}`
      : ''

  return { visibles, boton, idDibujo, aviso }
}
