import { useId } from 'react'
import type { ConteoFila, SectorFeature } from '@/api/cliente'
import { EstadoCarga } from '@/compartido/EstadoCarga'
import { EstadoError } from '@/compartido/EstadoError'
import { TEXTOS_INICIO } from '@/config/constantes'
import { useAparicion } from '../hooks/useAparicion'
import { EnlaceMapa } from './EnlaceMapa'
import { LeyendaInicio } from './LeyendaInicio'
import { MapaInicio } from './MapaInicio'

interface PropsFranjaSectores {
  estado: 'cargando' | 'listo' | 'error'
  sectores: readonly SectorFeature[]
  // Filas de /conteos (null mientras cargan o si fallan: el mapa muestra solo los nombres)
  filasConteos?: readonly ConteoFila[] | null
  onReintentar: () => void
}

// Franja de contraste a todo el ancho con el mapa compacto de los sectores.
export function FranjaSectores({
  estado,
  sectores,
  filasConteos = null,
  onReintentar,
}: PropsFranjaSectores) {
  const idTitulo = useId()
  const [anclarAparicion, claseAparicion] = useAparicion('alEntrar')
  return (
    <section
      ref={anclarAparicion}
      className={`inicio-franja ${claseAparicion}`}
      aria-labelledby={idTitulo}
    >
      <div className="inicio-franja__contenido">
        <div className="inicio-franja__texto">
          <h2 id={idTitulo} className="inicio-franja__titulo">
            {TEXTOS_INICIO.tituloFranja}
          </h2>
          <p className="inicio-franja__frase">{TEXTOS_INICIO.fraseFranja}</p>
          <div className="inicio-franja__acciones">
            <EnlaceMapa variante="franja" />
          </div>
          <LeyendaInicio />
        </div>
        <div className="inicio-franja__mapa">
          {estado === 'listo' && <MapaInicio sectores={sectores} filasConteos={filasConteos} />}
          {estado === 'cargando' && (
            <EstadoCarga
              etiqueta={TEXTOS_INICIO.cargandoSectores}
              forma="bloque"
              proporcion="var(--mapa-inicio-proporcion)"
            />
          )}
          {estado === 'error' && (
            <EstadoError mensaje={TEXTOS_INICIO.errorSectores} onReintentar={onReintentar} />
          )}
        </div>
      </div>
    </section>
  )
}
