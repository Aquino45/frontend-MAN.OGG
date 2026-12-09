// Sección del CO₂ de Cifras: los cuatro gráficos y, solo si algún valor graficado es simulado, el
// encabezado que lo dice. Todo sale de los datos; ningún texto afirma qué es real. El sector o la
// especie elegidos en el tablero se resaltan aquí sin quitar a los demás, que quedan de contexto.
import { useId, type CSSProperties } from 'react'
import { DURACION_ENTRADA_GRAFICOS_MS, TEXTOS_CIFRAS } from '@/config/constantes'
import { PASOS_ENTRADA_TABLERO } from '@/config/tablero'
import type { CifrasCo2 } from '../lib/cifrasCo2'
import { BloqueCo2Barras } from './BloqueCo2Barras'
import { BloqueTopCo2 } from './BloqueTopCo2'

interface PropsSeccionCo2 {
  // Las cifras de los árboles que cumplen todos los filtros
  cifras: CifrasCo2
  // Las mismas sin achicar por el sector elegido (para comparar sectores) y sin achicar por la
  // especie elegida (para comparar especies). Sin ellas se usan las de arriba.
  entreSectores?: CifrasCo2
  entreEspecies?: CifrasCo2
  sectorElegido?: number | null
  especieElegida?: string | null
  // Título de la sección y su lugar en la entrada escalonada del tablero
  titulo?: string
  paso?: number
}

export function SeccionCo2({
  cifras,
  entreSectores = cifras,
  entreEspecies = cifras,
  sectorElegido = null,
  especieElegida = null,
  titulo = TEXTOS_CIFRAS.co2.titulo,
  paso = 0,
}: PropsSeccionCo2) {
  const idTitulo = useId()
  const textos = TEXTOS_CIFRAS.co2
  // La duración de la entrada de las barras sale de las constantes; el CSS la lee de esta variable
  const estilo = {
    '--cifras-co2-entrada-duracion': `${DURACION_ENTRADA_GRAFICOS_MS}ms`,
    '--paso': Math.min(paso, PASOS_ENTRADA_TABLERO),
  } as CSSProperties
  const claveDelSector = sectorElegido === null ? null : String(sectorElegido)
  return (
    <section className="cifras-co2 tablero-seccion" aria-labelledby={idTitulo} style={estilo}>
      <h2 id={idTitulo} className="tablero-seccion__titulo">
        {titulo}
      </h2>
      {cifras.hayCo2Simulado && <p className="cifras-co2__simulado">{textos.simulado}</p>}
      <div className="cifras__bloques">
        <BloqueCo2Barras
          titulo={textos.almacenadoPorSector.titulo}
          descripcion={textos.almacenadoPorSector.descripcion}
          columna={textos.almacenadoPorSector.columna}
          filas={entreSectores.almacenadoPorSector}
          tipo="almacenado"
          sinDato={entreSectores.sinDatoAlmacenado}
          claveElegida={claveDelSector}
        />
        <BloqueCo2Barras
          titulo={textos.almacenadoPorEspecie.titulo}
          descripcion={textos.almacenadoPorEspecie.descripcion}
          columna={textos.almacenadoPorEspecie.columna}
          filas={entreEspecies.almacenadoPorEspecie}
          tipo="almacenado"
          sinDato={entreEspecies.sinDatoAlmacenado}
          claveElegida={especieElegida}
        />
        <BloqueCo2Barras
          titulo={textos.capturaPorSector.titulo}
          descripcion={textos.capturaPorSector.descripcion}
          columna={textos.capturaPorSector.columna}
          filas={entreSectores.capturaPorSector}
          tipo="captura"
          sinDato={entreSectores.sinDatoCaptura}
          claveElegida={claveDelSector}
        />
        <BloqueTopCo2 filas={cifras.top} sinDato={cifras.sinDatoAlmacenado} />
      </div>
    </section>
  )
}
