// Un texto de la especie (historia, datos curiosos). Si todavía no hay contenido redactado de la API se muestra
// «Pendiente de redactar» con una marca visible «Texto provisional»: nunca se presenta como contenido real.
// Con `lista` los datos van como lista; con `texto`, como un párrafo.
import { TEXTOS_CARTILLA } from '@/config/constantes'

interface PropsTextoDeEspecie {
  titulo: string
  // El texto de la API; null si no hay
  texto?: string | null
  // Varios textos de la API (uno por elemento); vacía si no hay
  lista?: readonly string[]
  // De dónde sale el contenido (la fuente de la ficha)
  fuente: string | null
}

export function TextoDeEspecie({ titulo, texto = null, lista, fuente }: PropsTextoDeEspecie) {
  const items = (lista ?? []).map((item) => item.trim()).filter(Boolean)
  const textoLimpio = texto?.trim() || null
  const hayContenido = lista === undefined ? textoLimpio !== null : items.length > 0
  return (
    <section className="texto-especie" aria-label={titulo}>
      <h3 className="texto-especie__titulo">{titulo}</h3>
      {!hayContenido ? (
        <div className="texto-provisional" data-provisional="true">
          <span className="texto-provisional__marca">{TEXTOS_CARTILLA.provisional}</span>
          <p className="texto-especie__cuerpo">{TEXTOS_CARTILLA.pendienteDeRedactar}</p>
        </div>
      ) : (
        <>
          {lista === undefined ? (
            <p className="texto-especie__cuerpo">{textoLimpio}</p>
          ) : (
            <ul className="texto-especie__lista">
              {items.map((item, indice) => (
                <li key={indice} className="texto-especie__cuerpo">
                  {item}
                </li>
              ))}
            </ul>
          )}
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
