// Un texto de la especie (historia, datos curiosos). Si todavía no hay texto redactado de la API se muestra
// «Pendiente de redactar» con una marca visible «Texto provisional»: nunca se presenta como contenido real.
import { TEXTOS_CARTILLA } from '@/config/constantes'

interface PropsTextoDeEspecie {
  titulo: string
  // El texto de la API; null si no hay
  texto: string | null
  // De dónde sale el texto (la fuente de la ficha)
  fuente: string | null
}

export function TextoDeEspecie({ titulo, texto, fuente }: PropsTextoDeEspecie) {
  return (
    <section className="texto-especie" aria-label={titulo}>
      <h3 className="texto-especie__titulo">{titulo}</h3>
      {texto === null ? (
        <div className="texto-provisional" data-provisional="true">
          <span className="texto-provisional__marca">{TEXTOS_CARTILLA.provisional}</span>
          <p className="texto-especie__cuerpo">{TEXTOS_CARTILLA.pendienteDeRedactar}</p>
        </div>
      ) : (
        <>
          <p className="texto-especie__cuerpo">{texto}</p>
          {fuente !== null && (
            <p className="texto-especie__fuente">
              {TEXTOS_CARTILLA.fuente} {fuente}
            </p>
          )}
        </>
      )}
    </section>
  )
}
