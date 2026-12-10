// Un grupo del equipo: tarjetas (nombre y cargo) o una lista de nombres. No muestra correos ni teléfonos: los datos
// ni los tienen.
import { useId } from 'react'
import type { GrupoDelEquipo as Grupo } from '@/config/colaboradores'

export function GrupoDelEquipo({ grupo }: { grupo: Grupo }) {
  const idTitulo = useId()
  return (
    <section className="equipo__grupo" aria-labelledby={idTitulo}>
      <h3 id={idTitulo} className="colaboradores__subtitulo">
        {grupo.titulo}
      </h3>
      {grupo.descripcion && <p className="equipo__descripcion">{grupo.descripcion}</p>}
      {grupo.formato === 'lista' ? (
        <ul className="equipo-lista">
          {grupo.personas.map((persona) => (
            <li key={persona.nombre} className="equipo-lista__persona">
              {persona.nombre}
            </li>
          ))}
        </ul>
      ) : (
        <ul className="equipo-tarjetas">
          {grupo.personas.map((persona) => (
            <li key={persona.nombre} className="persona-tarjeta">
              <span className="persona__nombre">{persona.nombre}</span>
              {persona.cargo !== null && <span className="persona__cargo">{persona.cargo}</span>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
