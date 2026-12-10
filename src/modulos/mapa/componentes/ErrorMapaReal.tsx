// Aviso de que el mapa de calles o el satelital no pudo cargar: dice qué pasó con palabras
// simples y deja dos salidas siempre a mano, volver a intentar o pasar al mapa ilustrado (que no
// depende de teselas). Usa la forma de los estados de error compartidos. No pide datos.
import '@/compartido/estados.estilos.css'
import { TEXTOS_SATELITE, type BaseMapaReal, type FalloMapaReal } from '@/config/satelite'

interface PropsErrorMapaReal {
  base: BaseMapaReal
  causa: FalloMapaReal
  onReintentar: () => void
  onVerIlustrado: () => void
}

export function ErrorMapaReal({ base, causa, onReintentar, onVerIlustrado }: PropsErrorMapaReal) {
  return (
    <div className="estado estado--error" role="alert">
      <p className="estado__mensaje">
        {TEXTOS_SATELITE.errorTitulo[base]} {TEXTOS_SATELITE.fallos[causa]}
      </p>
      <div className="error-mapa-real__acciones">
        <button type="button" className="boton" onClick={onVerIlustrado}>
          {TEXTOS_SATELITE.verIlustrado}
        </button>
        <button type="button" className="boton boton--secundario" onClick={onReintentar}>
          {TEXTOS_SATELITE.reintentar}
        </button>
      </div>
    </div>
  )
}
