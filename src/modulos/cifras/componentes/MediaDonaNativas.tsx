// Media dona de nativas y exóticas de los árboles a la vista.
import { TEXTOS_TABLERO } from '@/config/tablero'
import { MEDIA_DONA } from '../lib/medidasGraficos'
import type { ProporcionNativas } from '../lib/tablero'
import { trazoArco } from '../lib/trazosSvg'
import { hallazgoNativas } from '../lib/hallazgos'
import { Aparece } from './Aparece'
import { TarjetaGrafico } from './TarjetaGrafico'

const PORCENTAJE = 100
const entero = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 0 })

interface PropsMediaDonaNativas {
  nativas: ProporcionNativas | null
  clave: string
}

function MediaDona({ datos }: { datos: ProporcionNativas }) {
  const textos = TEXTOS_TABLERO.nativas
  const proporcion = datos.nativas / datos.total
  const centroX = MEDIA_DONA.ancho / 2
  const centroY = MEDIA_DONA.alto - MEDIA_DONA.grosor / 2 - 2
  const corte = Math.PI + proporcion * Math.PI
  const porcentaje = entero.format(proporcion * PORCENTAJE)
  return (
    <div className="tablero-media">
      <svg
        className="tablero-media__svg"
        viewBox={`0 0 ${MEDIA_DONA.ancho} ${MEDIA_DONA.alto}`}
        role="img"
        aria-label={textos.etiquetaMedia.replace('{p}', porcentaje)}
      >
        <path
          className="tablero-media__pista"
          d={trazoArco(centroX, centroY, MEDIA_DONA.radio, corte, 2 * Math.PI)}
        />
        <path
          className="tablero-media__valor"
          d={trazoArco(centroX, centroY, MEDIA_DONA.radio, Math.PI, corte)}
        />
        <text x={centroX} y={centroY - 6} className="tablero-dona__total">
          {porcentaje} %
        </text>
        <text x={centroX} y={centroY + 8} className="tablero-dona__sub">
          {textos.nativas.toLowerCase()}
        </text>
      </svg>
      <ul className="tablero-leyenda">
        <li className="tablero-leyenda__fila">
          <i className="tablero-leyenda__muestra" data-nativa="si" aria-hidden="true" />
          <span className="tablero-leyenda__nombre">
            <b>{textos.nativas}</b>
          </span>
          <span className="tablero-leyenda__cifra">{datos.nativas}</span>
        </li>
        <li className="tablero-leyenda__fila">
          <i className="tablero-leyenda__muestra" data-nativa="no" aria-hidden="true" />
          <span className="tablero-leyenda__nombre">
            <b>{textos.exoticas}</b>
          </span>
          <span className="tablero-leyenda__cifra">{datos.exoticas}</span>
        </li>
        {datos.sinDato > 0 && (
          <li className="tablero-leyenda__fila">
            <i className="tablero-leyenda__muestra" data-nativa="sin" aria-hidden="true" />
            <span className="tablero-leyenda__nombre">
              <b>{textos.sinDato}</b>
            </span>
            <span className="tablero-leyenda__cifra">{datos.sinDato}</span>
          </li>
        )}
      </ul>
    </div>
  )
}

export function MediaDonaNativas({ nativas, clave }: PropsMediaDonaNativas) {
  const textos = TEXTOS_TABLERO.nativas
  return (
    <TarjetaGrafico
      titulo={textos.titulo}
      hallazgo={hallazgoNativas(nativas)}
      descripcion={textos.descripcion}
      tabla={{
        grafico: textos.titulo,
        cabecera: [textos.columnaGrupo, textos.nativas, textos.exoticas, textos.sinDato],
        filas: nativas
          ? [
              [
                String(nativas.total),
                String(nativas.nativas),
                String(nativas.exoticas),
                String(nativas.sinDato),
              ],
            ]
          : [],
      }}
    >
      <Aparece clave={clave}>
        <div className="tablero-medias">{nativas && <MediaDona datos={nativas} />}</div>
      </Aparece>
    </TarjetaGrafico>
  )
}
