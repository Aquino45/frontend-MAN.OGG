// Panel del sector abierto: cabecera con los conteos del sector y lista de sus especies, con carga, error y vacío.
// No pide datos: recibe el estado de los árboles, el de /conteos y los callbacks por props.
import type { SectorPropiedades } from '@/api/cliente'
import { EstadoCarga } from '@/compartido/EstadoCarga'
import { EstadoError } from '@/compartido/EstadoError'
import { EstadoVacio } from '@/compartido/EstadoVacio'
import { conteoDeSector } from '@/compartido/conteos'
import { LineasDeConteo } from '@/compartido/LineasDeConteo'
import type { EstadoConteosDelCampus } from '@/compartido/useConteosDelCampus'
import { TEXTOS_CONTEOS, TEXTOS_MAPA, TEXTOS_PANEL } from '@/config/constantes'
import type { EstadoArbolesDeSector } from '../hooks/useArbolesDeSector'
import { especiesDelSector, type EspecieDelSector } from '../lib/especiesDeSector'
import { ListaEspecies } from './ListaEspecies'

interface PropsPanelSector {
  sector: SectorPropiedades
  arboles: EstadoArbolesDeSector
  // Los conteos de todo el campus (/conteos): de ahí salen los totales del sector y los números de cada especie
  conteos: EstadoConteosDelCampus
  fraseCarga: string
  // Especie resaltada en el mapa (la que se eligió o la del árbol abierto)
  claveEspecie: string | null
  // Se eligió una tarjeta: quien la usa resalta la especie y abre su cartilla, o quita el resaltado
  onElegirEspecie: (especie: EspecieDelSector) => void
  onVolver: () => void
  onReintentar: () => void
  // Vuelve a pedir solo /conteos
  onReintentarConteos: () => void
}

export function PanelSector({
  sector,
  arboles,
  conteos,
  fraseCarga,
  claveEspecie,
  onElegirEspecie,
  onVolver,
  onReintentar,
  onReintentarConteos,
}: PropsPanelSector) {
  const filasDelSector =
    conteos.estado === 'listo' ? conteos.filas.filter((fila) => fila.sector === sector.id) : null
  const cargando = arboles.estado === 'cargando' || conteos.estado === 'cargando'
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
        {conteos.estado === 'listo' && (
          <LineasDeConteo conteo={conteoDeSector(conteos.filas, sector.id)} />
        )}
        {sector.provisional && (
          <p className="panel-sector__nota">{TEXTOS_MAPA.limitesProvisionales}</p>
        )}
      </header>
      {cargando && arboles.estado !== 'error' && (
        <EstadoCarga etiqueta={fraseCarga} forma="lista" />
      )}
      {arboles.estado === 'error' && (
        <EstadoError mensaje={TEXTOS_PANEL.errorArboles} onReintentar={onReintentar} />
      )}
      {arboles.estado !== 'error' && conteos.estado === 'error' && (
        <EstadoError mensaje={TEXTOS_CONTEOS.error} onReintentar={onReintentarConteos} />
      )}
      {arboles.estado === 'listo' && filasDelSector !== null && (
        <EspeciesDelPanel
          especies={especiesDelSector(arboles.arboles, filasDelSector)}
          claveEspecie={claveEspecie}
          onElegirEspecie={onElegirEspecie}
        />
      )}
    </section>
  )
}

interface PropsEspeciesDelPanel {
  especies: readonly EspecieDelSector[]
  claveEspecie: string | null
  onElegirEspecie: (especie: EspecieDelSector) => void
}

function EspeciesDelPanel({ especies, claveEspecie, onElegirEspecie }: PropsEspeciesDelPanel) {
  if (especies.length === 0) return <EstadoVacio mensaje={TEXTOS_PANEL.sinArboles} />
  return (
    <ListaEspecies
      especies={especies}
      claveSeleccionada={claveEspecie}
      onElegir={onElegirEspecie}
    />
  )
}
