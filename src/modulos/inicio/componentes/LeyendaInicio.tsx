import { TEXTOS_INICIO } from '@/config/constantes'

// Leyenda del mapa de Inicio: límite continuo = definido; punteado = provisional.
export function LeyendaInicio() {
  return (
    <ul className="inicio-leyenda">
      <li className="inicio-leyenda__item">
        <span
          className="inicio-leyenda__muestra inicio-leyenda__muestra--definido"
          aria-hidden="true"
        />
        {TEXTOS_INICIO.leyendaDefinido}
      </li>
      <li className="inicio-leyenda__item">
        <span
          className="inicio-leyenda__muestra inicio-leyenda__muestra--provisional"
          aria-hidden="true"
        />
        {TEXTOS_INICIO.leyendaProvisional}
      </li>
    </ul>
  )
}
