// Altura de la especie: promedio y rango (mínima y máxima), medidos entre sus árboles.
import { SinDato } from '@/compartido/SinDato'
import { TEXTOS_CARTILLA } from '@/config/constantes'
import { formatearMedida } from '@/lib/formatear'
import type { AlturasDeEspecie } from '@/compartido/estadisticasEspecie'
import { textoMedidos } from '../lib/textosCartilla'

export function AlturasEspecie({ altura }: { altura: AlturasDeEspecie }) {
  const datos = [
    { etiqueta: TEXTOS_CARTILLA.alturaPromedio, valor: altura.promedio },
    { etiqueta: TEXTOS_CARTILLA.alturaMinima, valor: altura.minimo },
    { etiqueta: TEXTOS_CARTILLA.alturaMaxima, valor: altura.maximo },
  ]
  return (
    <section className="dato-especie" aria-label={TEXTOS_CARTILLA.altura}>
      <h3 className="dato-especie__titulo">{TEXTOS_CARTILLA.altura}</h3>
      <dl className="dato-especie__lista">
        {datos.map(({ etiqueta, valor }) => (
          <div key={etiqueta} className="dato-especie__par">
            <dt className="dato-especie__etiqueta">{etiqueta}</dt>
            <dd className="dato-especie__valor">
              {formatearMedida(valor, 'alturaM') ?? <SinDato />}
            </dd>
          </div>
        ))}
      </dl>
      {altura.medidos > 0 && <p className="dato-especie__nota">{textoMedidos(altura.medidos)}</p>}
    </section>
  )
}
