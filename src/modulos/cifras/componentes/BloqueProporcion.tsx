// Vivos y muertos de todo el campus, de /conteos.
import type { Conteo } from '@/compartido/conteos'
import { TEXTOS_BLOQUES_CIFRAS } from '@/config/tablero'
import { porcentajesDeProporcion } from '../lib/graficos'
import { formatearEntero } from '../lib/formatos'
import { DonaProporcion, LeyendaVivosMuertos } from './DonaProporcion'
import { MarcoGrafico } from './MarcoGrafico'

export function BloqueProporcion({ conteo }: { conteo: Conteo }) {
  const textos = TEXTOS_BLOQUES_CIFRAS.proporcion
  const { vivos, muertos } = conteo
  const parte = porcentajesDeProporcion(vivos, muertos)
  const filas = (['vivos', 'muertos'] as const).map((estado) => ({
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
        .replace('{pctMuertos}', String(parte.muertos))}
      leyenda={<LeyendaVivosMuertos cifras={{ vivos, muertos }} />}
    >
      <div className="cifras-proporcion">
        <DonaProporcion vivos={vivos} muertos={muertos} />
      </div>
    </MarcoGrafico>
  )
}
