// Esqueleto de la página mientras cargan las cifras: tres tarjetas y los gráficos, sin números.
import '@/compartido/estados.estilos.css'
import { ESQUELETO_CIFRAS } from '@/config/tablero'

const piezas = (cantidad: number) => Array.from({ length: cantidad }, (_, indice) => indice)

export function EsqueletoCifras({ etiqueta }: { etiqueta: string }) {
  return (
    <div className="estado-carga cifras-esqueleto" role="status" aria-busy="true">
      <span className="solo-lectores">{etiqueta}</span>
      <div className="cifras-resumen__lista" aria-hidden="true">
        {piezas(ESQUELETO_CIFRAS.tarjetas).map((indice) => (
          <div key={indice} className="cifras-esqueleto__tarjeta">
            <span className="estado-carga__barra estado-carga__barra--cifra" />
            <span className="estado-carga__barra estado-carga__barra--corta" />
          </div>
        ))}
      </div>
      <div className="cifras__bloques" aria-hidden="true">
        {piezas(ESQUELETO_CIFRAS.graficos).map((indice) => (
          <div key={indice} className="cifras-esqueleto__grafico">
            <span className="estado-carga__barra estado-carga__barra--titulo" />
            <span className="estado-carga__barra" />
            <span className="estado-carga__barra estado-carga__barra--corta" />
            <span className="estado-carga__barra" />
          </div>
        ))}
      </div>
    </div>
  )
}
