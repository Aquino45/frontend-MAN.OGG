// Generador de placas de madera (administración): placa individual y placas en bloque.
import '../estilos.css'
import { useMemo } from 'react'
import { EstadoCarga } from '@/compartido/EstadoCarga'
import { EstadoError } from '@/compartido/EstadoError'
import { useArbolesDelCampus } from '@/compartido/useArbolesDelCampus'
import { useSectoresDelCampus } from '@/compartido/useSectoresDelCampus'
import { obtenerUrlSitio } from '@/config/entorno'
import { TEXTOS_PLACAS } from '@/config/placas'
import { PlacaIndividual } from '../componentes/PlacaIndividual'
import { PlacasEnBloque } from '../componentes/PlacasEnBloque'
import { useImagenBase } from '../hooks/useImagenBase'

interface PropsVistaPlacas {
  // Dirección pública del sitio; por defecto sale del entorno. Se inyecta en los tests.
  urlSitio?: string | null
}

export function VistaPlacas({ urlSitio = obtenerUrlSitio() }: PropsVistaPlacas) {
  const sectores = useSectoresDelCampus()
  const arboles = useArbolesDelCampus(
    sectores.estado === 'listo' ? sectores.sectores.map((sector) => Number(sector.id)) : null,
  )
  const base = useImagenBase()
  const imagen = base.estado === 'listo' ? base.imagen : null
  const recursos = useMemo(
    () => (imagen && urlSitio ? { base: imagen, urlSitio } : null),
    [imagen, urlSitio],
  )
  const fallaDeDatos = sectores.estado === 'error' || arboles.estado === 'error'

  return (
    <section className="placas">
      <h1>{TEXTOS_PLACAS.titulo}</h1>
      <p>{TEXTOS_PLACAS.nota}</p>
      {urlSitio === null ? (
        <p role="alert">{TEXTOS_PLACAS.faltaUrlSitio}</p>
      ) : base.estado === 'error' ? (
        <p role="alert">{TEXTOS_PLACAS.errorBase}</p>
      ) : fallaDeDatos ? (
        <EstadoError
          mensaje={TEXTOS_PLACAS.errorDatos}
          onReintentar={sectores.estado === 'error' ? sectores.reintentar : arboles.reintentar}
        />
      ) : arboles.estado !== 'listo' || !recursos ? (
        <EstadoCarga etiqueta={TEXTOS_PLACAS.cargando} />
      ) : (
        <>
          <PlacaIndividual arboles={arboles.arboles} recursos={recursos} />
          <PlacasEnBloque arboles={arboles.arboles} recursos={recursos} />
        </>
      )}
    </section>
  )
}
