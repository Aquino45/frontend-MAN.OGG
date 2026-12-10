// Un grupo del equipo: tarjetas (nombre, cargo y, si la hay, su etiqueta), una lista de nombres o subgrupos (una
// tarjeta por subgrupo, con su subtítulo y su lista). No muestra correos ni teléfonos: los datos ni los tienen.
import { useId } from 'react'
import type { GrupoDelEquipo as Grupo, SubgrupoDelEquipo } from '@/config/colaboradores'

function Subgrupo({ subgrupo }: { subgrupo: SubgrupoDelEquipo }) {
  const idTitulo = useId()
  return (
    <section className="equipo-grupo" aria-labelledby={idTitulo}>
      <h4 id={idTitulo} className="equipo-grupo__titulo">
        {subgrupo.titulo}
      </h4>
      <ul className="equipo-lista">
        {subgrupo.personas.map((persona) => (
          <li key={persona.nombre} className="equipo-lista__persona">
            {persona.nombre}
          </li>
        ))}
      </ul>
    </section>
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
      {grupo.formato === 'grupos' ? (
        <div className="equipo-grupos">
          {(grupo.subgrupos ?? []).map((subgrupo) => (
            <Subgrupo key={subgrupo.titulo} subgrupo={subgrupo} />
          ))}
        </div>
      ) : grupo.formato === 'lista' ? (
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
              {persona.etiqueta && <span className="persona__etiqueta">{persona.etiqueta}</span>}
              <span className="persona__nombre">{persona.nombre}</span>
              {persona.cargo !== null && <span className="persona__cargo">{persona.cargo}</span>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
