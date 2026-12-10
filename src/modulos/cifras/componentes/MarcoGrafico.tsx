// La tarjeta de un gráfico: título, el dibujo como imagen con texto alternativo, la leyenda, la nota y
// la tabla equivalente en un desplegable. Entra la primera vez que se ve en pantalla.
import { useId, type ReactNode } from 'react'
import { useVisibleUnaVez } from '@/compartido/useVisibleUnaVez'
import { TEXTOS_BLOQUES_CIFRAS } from '@/config/tablero'
import { TablaDatos, type PropsTablaDatos } from './TablaDatos'

interface PropsMarcoGrafico extends PropsTablaDatos {
  alternativa: string
  nivel?: 2 | 3
  leyenda?: ReactNode
  // Aviso bajo el gráfico (por ejemplo, los árboles que no entran)
  nota?: ReactNode
  // El dibujo
  children: ReactNode
  // Id del dibujo, para el botón que lo controla, y ese botón (fuera de la imagen)
  idDibujo?: string
  pie?: ReactNode
}

export function MarcoGrafico({
  alternativa,
  nivel = 3,
  leyenda,
  nota,
  children,
  idDibujo,
  pie,
  ...tabla
}: PropsMarcoGrafico) {
  const idTitulo = useId()
  const [anclar, visible] = useVisibleUnaVez<HTMLElement>()
  const Titulo = nivel === 2 ? 'h2' : 'h3'
  return (
    <section
      ref={anclar}
      className="cifras-bloque cifras-entra"
      data-visible={visible}
      aria-labelledby={idTitulo}
    >
      <Titulo id={idTitulo} className="cifras-bloque__titulo">
        {tabla.titulo}
      </Titulo>
      {tabla.filas.length === 0 ? (
        <p className="cifras-nota">{TEXTOS_BLOQUES_CIFRAS.sinDato}</p>
      ) : (
        <>
          {leyenda}
          <div id={idDibujo} role="img" aria-label={alternativa}>
            {children}
          </div>
          {pie}
          {nota && <p className="cifras-nota">{nota}</p>}
          <details className="cifras-detalle">
            <summary className="cifras-detalle__resumen">{TEXTOS_BLOQUES_CIFRAS.verTabla}</summary>
            <TablaDatos {...tabla} />
          </details>
        </>
      )}
    </section>
  )
}
