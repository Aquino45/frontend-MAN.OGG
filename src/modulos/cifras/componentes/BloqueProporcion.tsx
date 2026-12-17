// Vivos, muertos y en revisión de todo el campus, de /conteos.
import type { Conteo } from '@/compartido/conteos'
import { TEXTOS_BLOQUES_CIFRAS } from '@/config/tablero'
import { porcentajesDeProporcion } from '../lib/graficos'
import { formatearEntero } from '../lib/formatos'
import { DonaProporcion, LeyendaEstados } from './DonaProporcion'
import { MarcoGrafico } from './MarcoGrafico'

export function BloqueProporcion({ conteo }: { conteo: Conteo }) {
  const textos = TEXTOS_BLOQUES_CIFRAS.proporcion
  const { vivos, muertos, enRevision } = conteo
  const parte = porcentajesDeProporcion(vivos, muertos, enRevision)
  const nota =
    enRevision === 0
      ? undefined
      : enRevision === 1
        ? textos.notaRevisionUno
        : textos.notaRevision.replace('{n}', formatearEntero(enRevision))
  const filas = (['vivos', 'muertos', 'enRevision'] as const).map((estado) => ({
    clave: estado,
    etiqueta: textos[estado],
    celdas: [
      formatearEntero(conteo[estado]),
      textos.porcentajeTexto.replace('{n}', String(parte[estado])),
    ],
  }))
  return (
    <MarcoGrafico
      nivel={2}
      titulo={textos.titulo}
      descripcion={textos.descripcion}
      columnas={[textos.columna, textos.valor, textos.porcentaje]}
      filas={filas}
      alternativa={textos.alternativa
        .replace('{vivos}', formatearEntero(vivos))
        .replace('{pctVivos}', String(parte.vivos))
        .replace('{muertos}', formatearEntero(muertos))
        .replace('{pctMuertos}', String(parte.muertos))
        .replace('{enRevision}', formatearEntero(enRevision))
        .replace('{pctRevision}', String(parte.enRevision))}
      leyenda={<LeyendaEstados cifras={{ vivos, muertos, enRevision }} />}
      nota={nota}
    >
      <div className="cifras-proporcion">
        <DonaProporcion vivos={vivos} muertos={muertos} enRevision={enRevision} />
      </div>
    </MarcoGrafico>
  )
}
