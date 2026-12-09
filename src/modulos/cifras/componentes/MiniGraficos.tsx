// Mini gráficos de las tarjetas de resumen. Son decorativos: el valor va escrito junto a ellos.
import { escalaLineal } from '../lib/escalas'
import { MINI } from '../lib/medidasGraficos'

function Lienzo({ children }: { children: React.ReactNode }) {
  return (
    <svg
      className="mini-grafico"
      viewBox={`0 0 ${MINI.ancho} ${MINI.alto}`}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  )
}

export interface ColumnaMini {
  valor: number
  // La columna del sector elegido en el filtro
  elegida?: boolean
}

// Una columna por sector
export function MiniColumnas({ columnas }: { columnas: readonly ColumnaMini[] }) {
  const maximo = Math.max(0, ...columnas.map((columna) => columna.valor))
  const alto = escalaLineal(0, maximo, 0, MINI.base - MINI.margen)
  return (
    <Lienzo>
      {columnas.map((columna, indice) => {
        const x = MINI.margen + indice * MINI.paso
        const altoColumna = maximo > 0 ? alto(columna.valor) : 0
        return (
          <g key={indice} data-elegida={columna.elegida ? 'si' : undefined}>
            <rect
              className="mini-columna"
              x={x}
              y={MINI.base - altoColumna}
              width={MINI.columna}
              height={altoColumna}
            />
          </g>
        )
      })}
    </Lienzo>
  )
}

export interface BarraMini {
  valor: number
  serie: number
}

// Una barra por especie, del color de su serie
export function MiniBarras({ barras }: { barras: readonly BarraMini[] }) {
  const maximo = Math.max(0, ...barras.map((barra) => barra.valor))
  const largo = escalaLineal(0, maximo, 0, MINI.ancho - MINI.margen)
  const alto = 6
  const paso = alto + 2.5
  return (
    <Lienzo>
      {barras.map((barra, indice) => (
        <rect
          key={indice}
          className="mini-serie"
          data-serie={barra.serie}
          x={0}
          y={indice * paso}
          width={maximo > 0 ? largo(barra.valor) : 0}
          height={alto}
          rx={1}
        />
      ))}
    </Lienzo>
  )
}

export interface PuntoMini {
  dapCm: number
  resaltado: boolean
}

const FILAS_DE_PUNTOS = 4

// Todos los DAP en una sola línea y el mayor resaltado
export function MiniPuntosDap({ puntos }: { puntos: readonly PuntoMini[] }) {
  const maximo = Math.max(0, ...puntos.map((punto) => punto.dapCm))
  const x = escalaLineal(0, maximo, MINI.margen, MINI.ancho - MINI.margen)
  return (
    <Lienzo>
      <line
        className="mini-eje"
        x1={MINI.margen}
        x2={MINI.ancho - MINI.margen}
        y1={MINI.base}
        y2={MINI.base}
      />
      {puntos.map((punto, indice) => (
        <circle
          key={indice}
          className={punto.resaltado ? 'mini-resalte' : 'mini-punto'}
          cx={maximo > 0 ? x(punto.dapCm) : MINI.margen}
          cy={8 + ((indice * 7) % (FILAS_DE_PUNTOS * 6))}
          r={punto.resaltado ? 3.4 : 1.8}
        />
      ))}
    </Lienzo>
  )
}

export interface ParteMini {
  valor: number
  clase: string
}

const ALTO_BARRA_MINI = 9

// Una barra partida en proporción por fila (nativas, exóticas y sin dato)
export function MiniProporciones({ filas }: { filas: readonly (readonly ParteMini[])[] }) {
  const separacion = ALTO_BARRA_MINI + 5
  const arriba = (MINI.alto - (filas.length * ALTO_BARRA_MINI + (filas.length - 1) * 5)) / 2
  return (
    <Lienzo>
      {filas.map((partes, fila) => {
        const total = partes.reduce((suma, parte) => suma + parte.valor, 0)
        let x = 0
        return (
          <g key={fila}>
            {partes.map((parte, indice) => {
              const largo = total > 0 ? (parte.valor / total) * MINI.ancho : 0
              const rect = (
                <rect
                  key={indice}
                  className={parte.clase}
                  x={x}
                  y={arriba + fila * separacion}
                  width={largo}
                  height={ALTO_BARRA_MINI}
                  rx={2}
                />
              )
              x += largo
              return rect
            })}
          </g>
        )
      })}
    </Lienzo>
  )
}
