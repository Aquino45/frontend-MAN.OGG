// Tarjeta de un gráfico del tablero: su título, la descripción, el gráfico (con su apoyo) y su tabla.
// El título que se lee dice el hallazgo de los datos cuando lo hay; el nombre del gráfico nombra
// siempre la región y su tabla, así no cambia al filtrar.
import type { ReactNode } from 'react'
import { TablaAccesible, type DatosDeTabla } from './TablaAccesible'

interface PropsTarjetaGrafico {
  // Nombre del gráfico («Especies»)
  titulo: string
  // Lo que dicen los datos («Palma real es la especie más común…»); sin él se lee el nombre
  hallazgo?: string | null
  descripcion?: ReactNode
  // Controles que cambian lo que mide el gráfico (por ejemplo, la medida del mapa de calor)
  controles?: ReactNode
  tabla?: DatosDeTabla
  clase?: string
  children: ReactNode
}

export function TarjetaGrafico({
  titulo,
  hallazgo,
  descripcion,
  controles,
  tabla,
  clase,
  children,
}: PropsTarjetaGrafico) {
  return (
    <section className={`tablero-tarjeta${clase ? ` ${clase}` : ''}`} aria-label={titulo}>
      <header className="tablero-tarjeta__cabeza">
        <h3 className="tablero-tarjeta__titulo">{hallazgo ?? titulo}</h3>
        {descripcion && <p className="tablero-tarjeta__descripcion">{descripcion}</p>}
      </header>
      {controles}
      <div className="tablero-tarjeta__cuerpo">{children}</div>
      {tabla && <TablaAccesible {...tabla} />}
    </section>
  )
}
