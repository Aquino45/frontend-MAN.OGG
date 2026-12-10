// La tabla equivalente de un gráfico. En pantallas angostas se desplaza hacia los lados, y se puede
// recorrer con el teclado.
import { TEXTOS_BLOQUES_CIFRAS } from '@/config/tablero'

export interface FilaTabla {
  clave: string
  etiqueta: string
  // Las celdas después de la etiqueta
  celdas: readonly string[]
}

export interface PropsTablaDatos {
  titulo: string
  // Descripción de la tabla (su caption)
  descripcion: string
  // Encabezados; el primero es el de la etiqueta
  columnas: readonly string[]
  filas: readonly FilaTabla[]
}

export function TablaDatos({ titulo, descripcion, columnas, filas }: PropsTablaDatos) {
  return (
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
  )
}
