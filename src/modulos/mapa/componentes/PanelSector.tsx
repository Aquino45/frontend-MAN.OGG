// Panel del sector abierto: cabecera y lista de sus especies, con carga, error y vacío.
// No pide datos: recibe el estado de la lista y los callbacks por props.
import type { SectorPropiedades } from '@/api/cliente'
import { EstadoCarga } from '@/compartido/EstadoCarga'
import { EstadoError } from '@/compartido/EstadoError'
import { EstadoVacio } from '@/compartido/EstadoVacio'
import { TEXTOS_MAPA, TEXTOS_PANEL } from '@/config/constantes'
import type { EstadoArbolesDeSector } from '../hooks/useArbolesDeSector'
import { especiesDelSector, type EspecieDelSector } from '../lib/especiesDeSector'
import { textoTotalArboles } from '../lib/textosSector'
import { ListaEspecies } from './ListaEspecies'

interface PropsPanelSector {
  sector: SectorPropiedades
  arboles: EstadoArbolesDeSector
  fraseCarga: string
  // Especie resaltada en el mapa (la que se eligió o la del árbol abierto)
  claveEspecie: string | null
  // Se eligió una tarjeta: quien la usa resalta la especie y abre su cartilla, o quita el resaltado
  onElegirEspecie: (especie: EspecieDelSector) => void
  onVolver: () => void
  onReintentar: () => void
}

export function PanelSector({
  sector,
  arboles,
  fraseCarga,
  claveEspecie,
  onElegirEspecie,
  onVolver,
  onReintentar,
}: PropsPanelSector) {
  return (
    <section className="panel-sector" aria-label={sector.nombre}>
      <button
        type="button"
        className="boton boton--secundario panel-sector__volver"
        onClick={onVolver}
      >
        {TEXTOS_PANEL.volverASectores}
      </button>
      <header className="panel-sector__cabecera">
        <h2 className="panel-sector__nombre">{sector.nombre}</h2>
        <p className="panel-sector__total">{textoTotalArboles(sector.total_arboles)}</p>
        {sector.provisional && (
          <p className="panel-sector__nota">{TEXTOS_MAPA.limitesProvisionales}</p>
        )}
      </header>
      {arboles.estado === 'cargando' && <EstadoCarga etiqueta={fraseCarga} forma="lista" />}
      {arboles.estado === 'error' && (
        <EstadoError mensaje={TEXTOS_PANEL.errorArboles} onReintentar={onReintentar} />
      )}
      {arboles.estado === 'listo' && arboles.arboles.length === 0 && (
        <EstadoVacio mensaje={TEXTOS_PANEL.sinArboles} />
      )}
      {arboles.estado === 'listo' && arboles.arboles.length > 0 && (
        <ListaEspecies
          especies={especiesDelSector(arboles.arboles)}
          claveSeleccionada={claveEspecie}
          onElegir={onElegirEspecie}
        />
      )}
    </section>
  )
}
