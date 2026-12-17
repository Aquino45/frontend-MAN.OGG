// Sin sesión no hay formulario: la cuenta se abre en el panel del censo, que manda aquí con ella.
import { TEXTOS_PLACAS } from '@/config/placas'

interface PropsSinSesion {
  // Dirección del panel (`VITE_URL_PANEL`); sin ella no hay a dónde mandar
  urlPanel: string | null
  // Por qué se cerró la sesión anterior
  aviso?: string
}

export function SinSesion({ urlPanel, aviso }: PropsSinSesion) {
  return (
    <div className="placas__opcion placas__acceso">
      <p>{TEXTOS_PLACAS.sinSesion}</p>
      {aviso && <p role="alert">{aviso}</p>}
      {urlPanel ? (
        <a className="boton" href={urlPanel}>
          {TEXTOS_PLACAS.irAlPanel}
        </a>
      ) : (
        <p role="status">{TEXTOS_PLACAS.sinUrlPanel}</p>
      )}
    </div>
  )
}
