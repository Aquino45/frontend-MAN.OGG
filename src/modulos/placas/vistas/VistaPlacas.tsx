// Generador de placas de madera (administración): primero la sesión, después el generador.
import '../estilos.css'
import { useCallback } from 'react'
import { obtenerUrlSitio } from '@/config/entorno'
import { TEXTOS_PLACAS } from '@/config/placas'
import { AccesoAdmin } from '../componentes/AccesoAdmin'
import { useSesionAdmin, type MotivoDeCierre } from '../hooks/useSesionAdmin'
import { GeneradorPlacas } from './GeneradorPlacas'

const AVISOS_DE_CIERRE: Record<MotivoDeCierre, string> = {
  vencida: TEXTOS_PLACAS.sesionVencida,
  rechazada: TEXTOS_PLACAS.sesionRechazada,
}

interface PropsVistaPlacas {
  // Dirección pública del sitio; por defecto sale del entorno. Se inyecta en los tests.
  urlSitio?: string | null
}

export function VistaPlacas({ urlSitio = obtenerUrlSitio() }: PropsVistaPlacas) {
  const { sesion, motivo, entrar, cerrar } = useSesionAdmin()
  const alPerderSesion = useCallback(() => cerrar('rechazada'), [cerrar])

  return (
    <section className="placas">
      <h1>{TEXTOS_PLACAS.titulo}</h1>
      {urlSitio === null ? (
        <p role="alert">{TEXTOS_PLACAS.faltaUrlSitio}</p>
      ) : !sesion ? (
        <AccesoAdmin alEntrar={entrar} aviso={motivo ? AVISOS_DE_CIERRE[motivo] : undefined} />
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
