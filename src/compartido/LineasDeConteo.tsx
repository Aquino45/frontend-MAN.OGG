// Las líneas de un conteo: «N árboles (N muertos)» (total = vivos + muertos) y, si hay, «N en revisión».
// Cada dato va escrito con su palabra (no solo con color o con un número suelto).
import './conteos.estilos.css'
import { TEXTOS_CONTEOS } from '@/config/constantes'
import { totalDeArboles, type Conteo } from './conteos'
import { textoArboles, textoEnRevision } from './textosConteos'

export function LineasDeConteo({ conteo }: { conteo: Conteo }) {
  return (
    <ul className="lineas-conteo" aria-label={TEXTOS_CONTEOS.grupo}>
      <li className="lineas-conteo__linea">
        {textoArboles(totalDeArboles(conteo), conteo.muertos)}
      </li>
      {conteo.enRevision > 0 && (
        <li className="lineas-conteo__linea">{textoEnRevision(conteo.enRevision)}</li>
      )}
    </ul>
  )
}
