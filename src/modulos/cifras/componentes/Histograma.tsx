// Histograma del DAP: árboles por rango de diámetro, de campo abajo y de ejemplo (borde punteado)
// encima. Los rangos no cambian al filtrar; las barras crecen o se achican desde la base. Cada
// rango escribe su número, se puede enfocar y dice su valor exacto; el más común va resaltado y
// los demás en un tono neutro.
import { TEXTOS_TABLERO } from '@/config/tablero'
import { useAnchoMedido } from '../hooks/useAnchoMedido'
import { useLecturaDeMarca } from '../hooks/useLecturaDeMarca'
import { escalaLineal, marcasRedondas } from '../lib/escalas'
import { hallazgoTamano, rangoMasComun } from '../lib/hallazgos'
import {
  ALTO_HISTOGRAMA_PX,
  ANCHO_POR_DEFECTO_PX,
  BAJADA_NUMEROS_EJE_X_HISTOGRAMA_PX,
  MARCAS_EJE_Y,
  MARGEN_EJES,
  MARGEN_TITULO_EJE_X_HISTOGRAMA_PX,
  MARGEN_TITULO_EJE_Y_PX,
  SEPARACION_BARRAS_PX,
  SUBIDA_NUMERO_BARRA_PX,
} from '../lib/medidasGraficos'
import type { HistogramaDap } from '../lib/tableroGraficos'
import { LecturaDeMarca } from './LecturaDeMarca'
import { TarjetaGrafico } from './TarjetaGrafico'

const entero = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 0 })

export function Histograma({ histograma }: { histograma: HistogramaDap }) {
  const textos = TEXTOS_TABLERO.histograma
  const [referencia, ancho] = useAnchoMedido<HTMLDivElement>(ANCHO_POR_DEFECTO_PX)
  const { lectura, marca } = useLecturaDeMarca()
  const alto = ALTO_HISTOGRAMA_PX
  const { rangos } = histograma
  const masComun = rangoMasComun(rangos)
  const maximo = Math.max(0, ...rangos.map((rango) => rango.campo + rango.ejemplo))
  const eje = marcasRedondas(maximo, MARCAS_EJE_Y, true)
  const base = alto - MARGEN_EJES.abajo
  const altoUtil = base - MARGEN_EJES.arriba
  const y = escalaLineal(0, eje.tope, base, MARGEN_EJES.arriba)
  const paso = (ancho - MARGEN_EJES.izquierda - MARGEN_EJES.derecha) / rangos.length
  const sinDapTexto =
    histograma.sinDap === 0
      ? null
      : histograma.sinDap === 1
        ? textos.sinDapUno
        : textos.sinDap.replace('{n}', entero.format(histograma.sinDap))

  return (
    <TarjetaGrafico
      titulo={textos.titulo}
      hallazgo={hallazgoTamano(histograma)}
      descripcion={textos.descripcion}
      tabla={{
        grafico: textos.titulo,
        cabecera: [textos.columnaRango, textos.campo, textos.ejemplo],
        filas: rangos.map((rango) => [
          textos.rango
            .replace('{desde}', entero.format(rango.desdeCm))
            .replace('{hasta}', entero.format(rango.hastaCm)),
          entero.format(rango.campo),
          entero.format(rango.ejemplo),
        ]),
      }}
    >
      <div ref={referencia} className="tablero-grafico">
        <svg
          className="tablero-histograma"
          viewBox={`0 0 ${ancho} ${alto}`}
          width={ancho}
          height={alto}
          role="group"
          aria-label={textos.titulo}
        >
          <g aria-hidden="true">
            {eje.marcas.map((linea) => (
              <g key={linea}>
                <line
                  className="tablero-rejilla"
                  x1={MARGEN_EJES.izquierda}
                  x2={ancho - MARGEN_EJES.derecha}
                  y1={y(linea)}
                  y2={y(linea)}
                />
                <text
                  className="tablero-eje tablero-eje--fin"
                  x={MARGEN_EJES.izquierda - 6}
                  y={y(linea) + 4}
                >
                  {entero.format(linea)}
                </text>
              </g>
            ))}
            <text
              className="tablero-eje tablero-eje--medio"
              transform={`translate(${MARGEN_TITULO_EJE_Y_PX} ${(MARGEN_EJES.arriba + base) / 2}) rotate(-90)`}
            >
              {TEXTOS_TABLERO.lectura.ejeArboles}
            </text>
            <text
              className="tablero-eje tablero-eje--medio"
              x={(MARGEN_EJES.izquierda + ancho - MARGEN_EJES.derecha) / 2}
              y={alto - MARGEN_TITULO_EJE_X_HISTOGRAMA_PX}
            >
              {textos.ejeX}
            </text>
          </g>
          {rangos.map((rango, indice) => {
            const x = MARGEN_EJES.izquierda + indice * paso + SEPARACION_BARRAS_PX / 2
            const ancha = Math.max(1, paso - SEPARACION_BARRAS_PX)
            const total = rango.campo + rango.ejemplo
            const fraccionCampo = eje.tope > 0 ? rango.campo / eje.tope : 0
            const fraccionEjemplo = eje.tope > 0 ? rango.ejemplo / eje.tope : 0
            const valor = TEXTOS_TABLERO.lectura.rangoDap
              .replace('{desde}', entero.format(rango.desdeCm))
              .replace('{hasta}', entero.format(rango.hastaCm))
              .replace('{campo}', entero.format(rango.campo))
              .replace('{ejemplo}', entero.format(rango.ejemplo))
            return (
              <g
                key={rango.desdeCm}
                className="tablero-rango"
                role="img"
                tabIndex={0}
                aria-label={valor}
                data-destacado={rango === masComun ? 'si' : undefined}
                {...marca(valor)}
              >
                {/* Toda la columna responde al cursor, no solo lo que mide la barra */}
                <rect
                  className="tablero-rango__zona"
                  x={x}
                  y={MARGEN_EJES.arriba}
                  width={ancha}
                  height={altoUtil}
                />
                <rect
                  className="tablero-barra"
                  x={x}
                  y={MARGEN_EJES.arriba}
                  width={ancha}
                  height={altoUtil}
                  style={{ transform: `scaleY(${fraccionCampo})` }}
                />
                <rect
                  className="tablero-barra tablero-barra--ejemplo"
                  x={x}
                  y={MARGEN_EJES.arriba}
                  width={ancha}
                  height={altoUtil}
                  style={{
                    transform: `translateY(${-fraccionCampo * altoUtil}px) scaleY(${fraccionEjemplo})`,
                  }}
                />
                {total > 0 && (
                  <text
                    className="tablero-rango__numero"
                    x={x + ancha / 2}
                    y={y(total) - SUBIDA_NUMERO_BARRA_PX}
                  >
                    {entero.format(total)}
                  </text>
                )}
                <text
                  className="tablero-eje tablero-eje--medio"
                  x={x + ancha / 2}
                  y={base + BAJADA_NUMEROS_EJE_X_HISTOGRAMA_PX}
                >
                  {entero.format(rango.desdeCm)}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
      <LecturaDeMarca lectura={lectura} />
      <ul className="tablero-apoyo">
        <li className="tablero-apoyo__item">
          <i className="tablero-barra-muestra" aria-hidden="true" />
          {TEXTOS_TABLERO.filtros.campo}
        </li>
        <li className="tablero-apoyo__item">
          <i className="tablero-barra-muestra" data-ejemplo="si" aria-hidden="true" />
          {textos.ejemplo}
        </li>
      </ul>
      {sinDapTexto && <p className="tablero-nota">{sinDapTexto}</p>}
    </TarjetaGrafico>
  )
}
