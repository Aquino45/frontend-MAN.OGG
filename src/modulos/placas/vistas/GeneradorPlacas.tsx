// El generador con sesión abierta: sector, listado de administración y las dos formas de placa.
import { useMemo, useState } from 'react'
import { EstadoCarga } from '@/compartido/EstadoCarga'
import { EstadoError } from '@/compartido/EstadoError'
import { EstadoVacio } from '@/compartido/EstadoVacio'
import { useSectoresDelCampus } from '@/compartido/useSectoresDelCampus'
import { TEXTOS_PLACAS } from '@/config/placas'
import { PlacaIndividual } from '../componentes/PlacaIndividual'
import { PlacasEnBloque } from '../componentes/PlacasEnBloque'
import { useArbolesParaPlacas } from '../hooks/useArbolesParaPlacas'
import { useImagenBase } from '../hooks/useImagenBase'

interface PropsGeneradorPlacas {
  urlSitio: string
  token: string
  // Debe ser estable: la usa el efecto que pide el listado
  alPerderSesion: () => void
}

export function GeneradorPlacas({ urlSitio, token, alPerderSesion }: PropsGeneradorPlacas) {
  const sectores = useSectoresDelCampus()
  const [sectorElegido, setSector] = useState<number | null>(null)
  const [generando, setGenerando] = useState(false)
  const primero = sectores.estado === 'listo' ? sectores.sectores[0] : undefined
  const sectorId = sectorElegido ?? (primero ? Number(primero.id) : null)
  const arboles = useArbolesParaPlacas(sectorId, token, alPerderSesion)
  const base = useImagenBase()
  const imagen = base.estado === 'listo' ? base.imagen : null
  const recursos = useMemo(() => (imagen ? { base: imagen, urlSitio } : null), [imagen, urlSitio])

  if (base.estado === 'error') return <p role="alert">{TEXTOS_PLACAS.errorBase}</p>
  if (sectores.estado === 'error') {
    return <EstadoError mensaje={TEXTOS_PLACAS.errorDatos} onReintentar={sectores.reintentar} />
  }
  if (sectores.estado !== 'listo') return <EstadoCarga etiqueta={TEXTOS_PLACAS.cargando} />

  return (
    <>
      <div className="placas__campos placas__acceso">
        <label>
          {TEXTOS_PLACAS.sector}
          <select
            value={sectorId ?? ''}
            disabled={generando}
            onChange={(evento) => setSector(Number(evento.target.value))}
          >
            {sectores.sectores.map((sector) => (
              <option key={sector.id} value={sector.id}>
                {sector.properties.nombre}
              </option>
            ))}
          </select>
        </label>
      </div>
      {arboles.estado === 'error' ? (
        <EstadoError mensaje={TEXTOS_PLACAS.errorDatos} onReintentar={arboles.reintentar} />
      ) : arboles.estado !== 'listo' || !recursos ? (
        <EstadoCarga etiqueta={TEXTOS_PLACAS.cargando} />
      ) : arboles.arboles.length === 0 ? (
        <EstadoVacio mensaje={TEXTOS_PLACAS.sectorSinArboles} />
      ) : (
        // La clave reinicia los campos al cambiar de sector
        <div key={sectorId} className="placas__sector">
          <PlacaIndividual arboles={arboles.arboles} recursos={recursos} />
          <PlacasEnBloque arboles={arboles.arboles} recursos={recursos} alGenerar={setGenerando} />
        </div>
      )}
    </>
  )
}
