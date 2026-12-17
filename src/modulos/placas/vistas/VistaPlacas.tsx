// Generador de placas de madera (administración): la sesión llega del panel del censo.
import '../estilos.css'
import { useCallback } from 'react'
import { obtenerUrlPanel, obtenerUrlSitio } from '@/config/entorno'
import { TEXTOS_PLACAS } from '@/config/placas'
import { SinSesion } from '../componentes/SinSesion'
import { useSesionAdmin, type MotivoDeCierre } from '../hooks/useSesionAdmin'
import { GeneradorPlacas } from './GeneradorPlacas'

const AVISOS_DE_CIERRE: Record<MotivoDeCierre, string> = {
  vencida: TEXTOS_PLACAS.sesionVencida,
  rechazada: TEXTOS_PLACAS.sesionRechazada,
}

interface PropsVistaPlacas {
  // Dirección pública del sitio; por defecto sale del entorno. Se inyecta en los tests.
  urlSitio?: string | null
  // Dirección del panel del censo; por defecto sale del entorno.
  urlPanel?: string | null
}

export function VistaPlacas({
  urlSitio = obtenerUrlSitio(),
  urlPanel = obtenerUrlPanel(),
}: PropsVistaPlacas) {
  const { sesion, motivo, cerrar } = useSesionAdmin()
  const alPerderSesion = useCallback(() => cerrar('rechazada'), [cerrar])

  return (
    <section className="placas">
      <h1>{TEXTOS_PLACAS.titulo}</h1>
      {urlSitio === null ? (
        <p role="alert">{TEXTOS_PLACAS.faltaUrlSitio}</p>
      ) : !sesion ? (
        <SinSesion urlPanel={urlPanel} aviso={motivo ? AVISOS_DE_CIERRE[motivo] : undefined} />
      ) : (
        <>
          <div className="placas__sesion">
            <p>
              {TEXTOS_PLACAS.sesionDe} {sesion.usuario}
            </p>
            <button type="button" className="boton" onClick={() => cerrar()}>
              {TEXTOS_PLACAS.salir}
            </button>
          </div>
          <p>{TEXTOS_PLACAS.nota}</p>
          <GeneradorPlacas
            urlSitio={urlSitio}
            token={sesion.token}
            alPerderSesion={alPerderSesion}
          />
        </>
      )}
    </section>
  )
}
