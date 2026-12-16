// Página «Cifras del censo»: solo información general y por especie. Todo sale de los árboles y los
// sectores que entrega la API; no hay nada por árbol ni filtros (la URL no se lee). Cada gráfico
// trae texto alternativo y su tabla.
import '../estilos.css'
import '../graficos.estilos.css'
import { useMemo, type CSSProperties } from 'react'
import { EstadoError } from '@/compartido/EstadoError'
import { EstadoVacio } from '@/compartido/EstadoVacio'
import { useArbolesDelCampus } from '@/compartido/useArbolesDelCampus'
import { useConteosDelCampus } from '@/compartido/useConteosDelCampus'
import { useSectoresDelCampus } from '@/compartido/useSectoresDelCampus'
import { DURACION_ENTRADA_GRAFICOS_MS, TEXTOS_CIFRAS } from '@/config/constantes'
import { TEXTOS_BLOQUES_CIFRAS } from '@/config/tablero'
import { BloqueAlturas } from '../componentes/BloqueAlturas'
import { BloqueProporcion } from '../componentes/BloqueProporcion'
import { BloquesPorEspecie } from '../componentes/BloquesPorEspecie'
import { BloquesPorSector } from '../componentes/BloquesPorSector'
import { EsqueletoCifras } from '../componentes/EsqueletoCifras'
import { ResumenCifras } from '../componentes/ResumenCifras'
import { calcularCifrasCenso } from '../lib/cifrasCenso'

// La duración de la entrada de las barras sale de las constantes; el CSS la lee de esta variable
const ESTILO_ENTRADA = {
  '--cifras-entrada-duracion': `${DURACION_ENTRADA_GRAFICOS_MS}ms`,
} as CSSProperties

export function VistaCifras() {
  const sectores = useSectoresDelCampus()
  const sectoresListos = sectores.estado === 'listo' ? sectores.sectores : null
  const idsDeSectores = useMemo(
    () => sectoresListos?.map((sector) => sector.properties.id) ?? null,
    [sectoresListos],
  )
  const arboles = useArbolesDelCampus(idsDeSectores)
  const arbolesListos = arboles.estado === 'listo' ? arboles.arboles : null
  const conteos = useConteosDelCampus()
  const filasListas = conteos.estado === 'listo' ? conteos.filas : null

  const cifras = useMemo(
    () =>
      sectoresListos && arbolesListos && filasListas
        ? calcularCifrasCenso(sectoresListos, arbolesListos, filasListas)
        : null,
    [sectoresListos, arbolesListos, filasListas],
  )

  const hayError =
    sectores.estado === 'error' || arboles.estado === 'error' || conteos.estado === 'error'
  // «Reintentar» vuelve a pedir solo lo que falló
  const reintentar =
    sectores.estado === 'error'
      ? sectores.reintentar
      : arboles.estado === 'error'
        ? arboles.reintentar
        : conteos.reintentar
  const sinArboles = filasListas !== null && filasListas.length === 0

  return (
    <section className="cifras" style={ESTILO_ENTRADA}>
      <h1 className="cifras__titulo">{TEXTOS_CIFRAS.titulo}</h1>
      {hayError && <EstadoError mensaje={TEXTOS_CIFRAS.error} onReintentar={reintentar} />}
      {!hayError && cifras === null && <EsqueletoCifras etiqueta={TEXTOS_CIFRAS.cargando} />}
      {!hayError && sinArboles && <EstadoVacio mensaje={TEXTOS_CIFRAS.sinArboles} />}
      {!hayError && cifras !== null && !sinArboles && (
        <>
          <p className="cifras__nota">{TEXTOS_BLOQUES_CIFRAS.intro}</p>
          <ResumenCifras
            conteo={cifras.conteo}
            especies={cifras.especies}
            sectores={cifras.sectores}
          />
          <div className="cifras__bloques">
            <BloqueProporcion conteo={cifras.conteo} />
            <BloqueAlturas distribucion={cifras.alturas} />
          </div>
          <BloquesPorSector filas={cifras.porSector} />
          <BloquesPorEspecie
            filas={cifras.porEspecie}
            sinEspecie={cifras.sinEspecie}
            sinDatoCo2={cifras.sinDatoCo2}
          />
        </>
      )}
    </section>
  )
}
