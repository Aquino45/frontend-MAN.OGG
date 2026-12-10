// Los conteos de la especie (de /conteos): «N vivos (de ellos N sin ubicar)», «N muertos» y, si hay, «N en
// revisión». Si /conteos falla, el error compartido con «Reintentar»; el resto de la cartilla sigue igual.
import { EstadoError } from '@/compartido/EstadoError'
import { LineasDeConteo } from '@/compartido/LineasDeConteo'
import { TEXTOS_CONTEOS } from '@/config/constantes'
import type { EstadoConteosDeEspecie } from '../lib/conteosDeEspecie'

interface PropsConteosEspecie {
  conteos: EstadoConteosDeEspecie
  onReintentar?: () => void
}

export function ConteosEspecie({ conteos, onReintentar }: PropsConteosEspecie) {
  if (conteos.estado === 'error') {
    return <EstadoError mensaje={TEXTOS_CONTEOS.error} onReintentar={onReintentar ?? (() => {})} />
  }
  if (conteos.estado !== 'listo' || conteos.conteo === null) return null
  return (
    <section className="conteos-especie">
      <LineasDeConteo conteo={conteos.conteo} />
    </section>
  )
}
