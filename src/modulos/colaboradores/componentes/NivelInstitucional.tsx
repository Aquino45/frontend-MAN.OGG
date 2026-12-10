// Un nivel de colaboradores institucionales: su subtítulo, la marca «Provisional» si toca y la cuadrícula de logos.
import { useId } from 'react'
import { TEXTOS_COLABORADORES } from '@/config/constantes'
import type { Institucion, NivelInstitucional as Nivel } from '@/config/colaboradores'
import { LogoColaborador } from './LogoColaborador'

interface PropsNivelInstitucional {
  nivel: Nivel
  instituciones: readonly Institucion[]
}

export function NivelInstitucional({ nivel, instituciones }: PropsNivelInstitucional) {
  const idTitulo = useId()
  return (
    <section
      className="colaboradores__nivel"
      aria-labelledby={idTitulo}
      data-provisional={nivel.provisional}
    >
      <div className="colaboradores__nivel-cabecera">
        <h3 id={idTitulo} className="colaboradores__subtitulo">
          {nivel.titulo}
        </h3>
        {nivel.provisional && (
          <span className="colaboradores__marca">{TEXTOS_COLABORADORES.provisional}</span>
        )}
      </div>
      <ul className="colaboradores__logos">
        {instituciones.map((institucion) => (
          <li key={institucion.nombre} className="colaboradores__logo">
            <LogoColaborador institucion={institucion} />
          </li>
        ))}
      </ul>
    </section>
  )
}
