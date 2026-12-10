// Un grupo del equipo: tarjetas (nombre y cargo) o una lista de nombres. Sin nombre dice «Nombre por definir»
// con la marca «Provisional». No muestra correos ni teléfonos: los datos ni los tienen.
import { useId } from 'react'
import { TEXTOS_COLABORADORES } from '@/config/constantes'
import type { GrupoDelEquipo as Grupo, Persona } from '@/config/colaboradores'

function NombreDePersona({ persona }: { persona: Persona }) {
  if (persona.nombre !== null) return <span className="persona__nombre">{persona.nombre}</span>
  return (
    <>
      <span className="persona__nombre persona__nombre--pendiente">
        {TEXTOS_COLABORADORES.nombrePorDefinir}
      </span>
      <span className="colaboradores__marca">{TEXTOS_COLABORADORES.provisional}</span>
    </>
  )
}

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
          {grupo.personas.map((persona, indice) => (
            <li key={indice} className="equipo-lista__persona">
              <NombreDePersona persona={persona} />
            </li>
          ))}
        </ul>
      ) : (
        <ul className="equipo-tarjetas">
          {grupo.personas.map((persona, indice) => (
            <li key={indice} className="persona-tarjeta">
              <NombreDePersona persona={persona} />
              {persona.cargo !== null && <span className="persona__cargo">{persona.cargo}</span>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
