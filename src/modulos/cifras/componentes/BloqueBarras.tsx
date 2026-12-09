// Un gráfico de barras con su tabla: cada barra escribe su valor (no depende del color) y la tabla de
// debajo lleva los mismos datos en texto. El gráfico se oculta a los lectores de pantalla: la tabla
// lo dice todo.
import { useId, type ReactNode } from 'react'
import { TEXTOS_BLOQUES_CIFRAS } from '@/config/tablero'

export interface FilaBarras {
  clave: string
  etiqueta: string
  // Lo que mide la barra (0 o más); la más grande ocupa todo el ancho
  valor: number
  // El valor escrito junto a la barra
  texto: string
  // Las celdas de la tabla después de la etiqueta
  celdas: readonly string[]
}

interface PropsBloqueBarras {
  titulo: string
  // Descripción de la tabla (su caption)
  descripcion: string
  // Encabezados de la tabla; el primero es el de la etiqueta
  columnas: readonly string[]
  filas: readonly FilaBarras[]
  // Aviso bajo el gráfico (por ejemplo, los árboles que no entran)
  nota?: ReactNode
  // Aviso destacado, con borde punteado, sobre el gráfico (por ejemplo, que el CO₂ es simulado)
  aviso?: string
}

const PORCENTAJE_COMPLETO = 100

const porcentaje = (valor: number, maximo: number): string =>
  `${maximo === 0 ? 0 : (valor / maximo) * PORCENTAJE_COMPLETO}%`

export function BloqueBarras({
  titulo,
  descripcion,
  columnas,
  filas,
  nota,
  aviso,
}: PropsBloqueBarras) {
  const idTitulo = useId()
  const maximo = Math.max(0, ...filas.map(({ valor }) => valor))
  return (
    <section className="cifras-bloque" aria-labelledby={idTitulo}>
      <h3 id={idTitulo} className="cifras-bloque__titulo">
        {titulo}
      </h3>
      {aviso && <p className="cifras-aviso">{aviso}</p>}
      {filas.length === 0 ? (
        <p className="cifras-nota">{TEXTOS_BLOQUES_CIFRAS.sinDato}</p>
      ) : (
        <>
          <ul className="cifras-grafico" aria-hidden="true">
            {filas.map(({ clave, etiqueta, valor, texto }) => (
              <li key={clave} className="cifras-grafico__fila">
                <span className="cifras-grafico__etiqueta">{etiqueta}</span>
                <span className="cifras-grafico__barra">
                  <span
                    className="cifras-grafico__relleno"
                    style={{ inlineSize: porcentaje(valor, maximo) }}
                  />
                </span>
                <span className="cifras-grafico__valores">{texto}</span>
              </li>
            ))}
          </ul>
          {nota && <p className="cifras-nota">{nota}</p>}
          <div
            className="cifras-tabla"
            role="region"
            tabIndex={0}
            aria-label={`${titulo}. ${TEXTOS_BLOQUES_CIFRAS.tablaConDesplazamiento}`}
          >
            <table className="cifras-tabla__tabla">
              <caption className="cifras-tabla__caption">{descripcion}</caption>
              <thead>
                <tr>
                  {columnas.map((columna, indice) => (
                    <th
                      key={columna}
                      scope="col"
                      className={indice > 0 ? 'cifras-tabla__numero' : undefined}
                    >
                      {columna}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filas.map(({ clave, etiqueta, celdas }) => (
                  <tr key={clave}>
                    <th scope="row">{etiqueta}</th>
                    {celdas.map((celda, indice) => (
                      <td key={indice} className="cifras-tabla__numero">
                        {celda}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  )
}
