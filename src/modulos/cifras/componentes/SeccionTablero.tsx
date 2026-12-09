// Una sección del tablero: un capítulo de la historia del censo, con su título en lenguaje simple.
// `paso` es su lugar en la entrada escalonada (entra una sola vez; al filtrar no se vuelve a montar).
import { useId, type CSSProperties, type ReactNode } from 'react'
import { PASOS_ENTRADA_TABLERO } from '@/config/tablero'

interface PropsSeccionTablero {
  titulo: string
  paso: number
  children: ReactNode
}

export function SeccionTablero({ titulo, paso, children }: PropsSeccionTablero) {
  const idTitulo = useId()
  return (
    <section
      className="tablero-seccion"
      aria-labelledby={idTitulo}
      style={{ '--paso': Math.min(paso, PASOS_ENTRADA_TABLERO) } as CSSProperties}
    >
      <h2 id={idTitulo} className="tablero-seccion__titulo">
        {titulo}
      </h2>
      {children}
    </section>
  )
}
