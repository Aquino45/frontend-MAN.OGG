// Un logo institucional: la versión que toca según el tema (el CSS esconde la otra), con su texto
// alternativo y, si hay enlace, abierto en pestaña nueva. Sin logo es una tarjeta de texto.
import { TEXTOS_COLABORADORES } from '@/config/constantes'
import type { Institucion } from '@/config/colaboradores'
import { logosDe } from '../lib/logosDeColaboradores'

export function LogoColaborador({ institucion }: { institucion: Institucion }) {
  const logos = logosDe(institucion.logo)
  const imagenes =
    logos === null ? (
      <span className="logo-colaborador__sin-logo">{institucion.nombre}</span>
    ) : (
      <>
        <img
          className="logo-colaborador__imagen logo-colaborador__imagen--claro"
          src={logos.claro}
          alt={institucion.nombre}
          loading="lazy"
          decoding="async"
        />
        <img
          className="logo-colaborador__imagen logo-colaborador__imagen--oscuro"
          src={logos.oscuro}
          alt={institucion.nombre}
          loading="lazy"
          decoding="async"
        />
      </>
    )
  const clases = `logo-colaborador${institucion.contornoEnOscuro ? ' logo-colaborador--contorno' : ''}`
  return institucion.enlace === null ? (
    <span className={clases}>{imagenes}</span>
  ) : (
    <a
      className={clases}
      href={institucion.enlace}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${institucion.nombre} ${TEXTOS_COLABORADORES.nuevaPestana}`}
    >
      {imagenes}
    </a>
  )
}
