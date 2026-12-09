// Página «Cifras del censo»: solo información general y por especie. Todo sale de los árboles y los
// sectores que entrega la API; no hay nada por árbol ni filtros (la URL no se lee). Cada gráfico
// trae su tabla en texto.
import '../estilos.css'
import { useMemo, type CSSProperties } from 'react'
import { EstadoCarga } from '@/compartido/EstadoCarga'
import { EstadoError } from '@/compartido/EstadoError'
import { EstadoVacio } from '@/compartido/EstadoVacio'
import { useArbolesDelCampus } from '@/compartido/useArbolesDelCampus'
import { useSectoresDelCampus } from '@/compartido/useSectoresDelCampus'
import { DURACION_ENTRADA_GRAFICOS_MS, TEXTOS_CIFRAS } from '@/config/constantes'
import { BLOQUES_ESQUELETO_TABLERO, TEXTOS_BLOQUES_CIFRAS } from '@/config/tablero'
import { BloquesPorEspecie } from '../componentes/BloquesPorEspecie'
import { BloquesPorSector } from '../componentes/BloquesPorSector'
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

  const cifras = useMemo(
    () =>
      sectoresListos && arbolesListos ? calcularCifrasCenso(sectoresListos, arbolesListos) : null,
    [sectoresListos, arbolesListos],
  )

  const hayError = sectores.estado === 'error' || arboles.estado === 'error'
  const reintentar = sectores.estado === 'error' ? sectores.reintentar : arboles.reintentar
  const sinArboles = arbolesListos !== null && arbolesListos.length === 0

  return (
    <section className="cifras" style={ESTILO_ENTRADA}>
      <h1 className="cifras__titulo">{TEXTOS_CIFRAS.titulo}</h1>
      {hayError && <EstadoError mensaje={TEXTOS_CIFRAS.error} onReintentar={reintentar} />}
      {!hayError && cifras === null && (
        <EstadoCarga
          etiqueta={TEXTOS_CIFRAS.cargando}
          forma="lista"
          cantidad={BLOQUES_ESQUELETO_TABLERO}
        />
      )}
      {!hayError && sinArboles && <EstadoVacio mensaje={TEXTOS_CIFRAS.sinArboles} />}
      {!hayError && cifras !== null && !sinArboles && (
        <>
          <p className="cifras__nota">{TEXTOS_BLOQUES_CIFRAS.intro}</p>
          <ResumenCifras
            arboles={cifras.totalArboles}
            especies={cifras.especies}
            sectores={cifras.sectores}
          />
          <BloquesPorSector filas={cifras.porSector} />
          <BloquesPorEspecie
            filas={cifras.porEspecie}
            sinEspecie={cifras.sinEspecie}
            hayCo2Simulado={cifras.hayCo2Simulado}
          />
        </>
      )}
    </section>
  )
}
