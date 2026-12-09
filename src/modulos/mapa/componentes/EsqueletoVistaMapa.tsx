// Esqueleto de toda la vista del mapa mientras llegan los sectores: los botones de vista ya en su
// sitio (deshabilitados), el esqueleto del mapa y, si la dirección ya trae un sector, el del panel.
// Ocupa los mismos lugares que la vista, para que la página no salte cuando llegan los datos.
import type { CSSProperties } from 'react'
import { MAPA_ESQUELETO_RENGLONES_PANEL } from '@/config/constantes'
import type { VistaMapaTipo } from '@/config/satelite'
import type { FaseDeCarga } from '../hooks/useCargaSinParpadeo'
import type { SiluetaMapa } from '../lib/siluetaSectores'
import { VARIABLES_DE_CARGA } from '../lib/variablesDeCarga'
import { ControlVistaMapa } from './ControlVistaMapa'
import { EsqueletoMapa } from './EsqueletoMapa'

interface PropsEsqueletoVistaMapa {
  fase: Exclude<FaseDeCarga, 'contenido'>
  // Frase de carga, visible
  etiqueta: string
  vistas: readonly VistaMapaTipo[]
  silueta: SiluetaMapa | null
  // La dirección ya trae un sector: al cargar habrá panel
  conPanel: boolean
}

const VISTA_INICIAL: VistaMapaTipo = 'ilustrado'
const SIN_ACCION = () => {}
const RENGLONES = Array.from({ length: MAPA_ESQUELETO_RENGLONES_PANEL }, (_, indice) => indice)

export function EsqueletoVistaMapa({
  fase,
  etiqueta,
  vistas,
  silueta,
  conPanel,
}: PropsEsqueletoVistaMapa) {
  // Solo cuenta mientras se ve: en la espera reserva su lugar y al irse queda encima de lo que ya
  // llegó, y en ninguno de los dos casos se toca ni se anuncia
  const fueraDeEscena = fase !== 'esqueleto'
  return (
    <div
      className={`esqueleto-vista esqueleto-capa${conPanel ? ' esqueleto-vista--con-panel' : ''}`}
      data-fase={fase}
      aria-hidden={fueraDeEscena || undefined}
      inert={fueraDeEscena}
      style={VARIABLES_DE_CARGA as CSSProperties}
    >
      <div className="vista-mapa__mapa">
        <ControlVistaMapa
          vista={VISTA_INICIAL}
          vistas={vistas}
          onCambiarVista={SIN_ACCION}
          deshabilitado
        />
        <EsqueletoMapa etiqueta={etiqueta} silueta={silueta} fase={fase} />
      </div>
      {conPanel && (
        <div className="esqueleto-panel" aria-hidden="true">
          <span className="esqueleto-panel__titulo" />
          <span className="esqueleto-panel__subtitulo" />
          {RENGLONES.map((renglon) => (
            <span key={renglon} className="esqueleto-panel__renglon" />
          ))}
        </div>
      )}
    </div>
  )
}
