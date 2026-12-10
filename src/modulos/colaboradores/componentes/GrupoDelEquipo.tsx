// Un grupo del equipo: tarjetas (nombre, cargo y, si la hay, su etiqueta), una lista de nombres o subgrupos (una
// tarjeta por subgrupo, con su subtítulo y su lista). No muestra correos ni teléfonos: los datos ni los tienen.
import { useId } from 'react'
import type { GrupoDelEquipo as Grupo, SubgrupoDelEquipo } from '@/config/colaboradores'

function inicialesDe(nombre: string): string {
  const palabras = nombre
    .trim()
    .split(/\s+/)
    .filter((parte) => parte.length > 0 && !parte.endsWith('.'))
  if (palabras.length === 0) return '•'
  if (palabras.length === 1) return palabras[0].slice(0, 2).toUpperCase()
  const segunda = palabras.length >= 3 ? palabras[2] : palabras[1]
  return `${palabras[0][0]}${segunda[0]}`.toUpperCase()
}

function Subgrupo({ subgrupo, indice }: { subgrupo: SubgrupoDelEquipo; indice: number }) {
  const idTitulo = useId()
  const numero = String(indice + 1).padStart(2, '0')
  const total = subgrupo.personas.length
  const etiquetaTotal = total === 1 ? '1 integrante' : `${total} integrantes`

  return (
    <section className="equipo-grupo" aria-labelledby={idTitulo}>
      <header className="equipo-grupo__cabecera">
        <div className="equipo-grupo__identidad">
          <span className="equipo-grupo__numero" aria-hidden="true">
            {numero}
          </span>
          <h4 id={idTitulo} className="equipo-grupo__titulo">
            {subgrupo.titulo}
          </h4>
        </div>
        <span className="equipo-grupo__conteo" aria-hidden="true">
          {etiquetaTotal}
        </span>
      </header>
      <ul className="equipo-lista">
        {subgrupo.personas.map((persona) => (
          <li key={persona.nombre} className="equipo-lista__persona">
            <span className="equipo-lista__avatar" aria-hidden="true">
              {inicialesDe(persona.nombre)}
            </span>
            <span className="equipo-lista__nombre">{persona.nombre}</span>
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
          {(grupo.subgrupos ?? []).map((subgrupo, indice) => (
            <Subgrupo key={subgrupo.titulo} subgrupo={subgrupo} indice={indice} />
          ))}
        </div>
      ) : grupo.formato === 'lista' ? (
        <ul className="equipo-lista">
          {grupo.personas.map((persona) => (
            <li key={persona.nombre} className="equipo-lista__persona">
              <span className="equipo-lista__avatar" aria-hidden="true">
                {inicialesDe(persona.nombre)}
              </span>
              <span className="equipo-lista__nombre">{persona.nombre}</span>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="equipo-tarjetas">
          {grupo.personas.map((persona) => (
            <li key={persona.nombre} className="persona-tarjeta">
              <span className="persona__avatar" aria-hidden="true">
                {inicialesDe(persona.nombre)}
              </span>
              <div className="persona__datos">
                {persona.etiqueta && <span className="persona__etiqueta">{persona.etiqueta}</span>}
                <span className="persona__nombre">{persona.nombre}</span>
                {persona.cargo !== null && <span className="persona__cargo">{persona.cargo}</span>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
