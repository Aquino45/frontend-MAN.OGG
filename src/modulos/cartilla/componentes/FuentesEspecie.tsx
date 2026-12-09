// Las fuentes de la historia y los datos curiosos de la especie, una sola vez: solo el nombre de cada sitio,
// como enlace a su página (pestaña nueva, con aviso para lectores de pantalla).
import { TEXTOS_CARTILLA } from '@/config/constantes'
import type { FuenteDeFicha } from '../lib/fuentesDeFicha'

interface PropsFuentesEspecie {
  fuentes: readonly FuenteDeFicha[]
}

export function FuentesEspecie({ fuentes }: PropsFuentesEspecie) {
  if (fuentes.length === 0) return null
  return (
    <section className="fuentes-especie" aria-label={TEXTOS_CARTILLA.fuentes}>
      <p className="fuentes-especie__texto">
        {TEXTOS_CARTILLA.fuentes}:{' '}
        {fuentes.map((fuente, indice) => (
          <span key={fuente.nombre}>
            {indice > 0 && ', '}
            {fuente.url === null ? (
              fuente.nombre
            ) : (
              <a
                href={fuente.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${fuente.nombre} ${TEXTOS_CARTILLA.fuenteNuevaPestana}`}
              >
                {fuente.nombre}
              </a>
            )}
          </span>
        ))}
      </p>
    </section>
  )
}
