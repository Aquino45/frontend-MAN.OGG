import { useId } from 'react'
import { Link } from 'react-router'
import { ConteoAnimado } from '@/compartido/ConteoAnimado'
import { EstadoCarga } from '@/compartido/EstadoCarga'
import { EstadoError } from '@/compartido/EstadoError'
import { useEnlaceConTransicion } from '@/compartido/useEnlaceConTransicion'
import { CANTIDAD_CIFRAS_INICIO, RUTAS, TEXTOS_INICIO } from '@/config/constantes'
import { useAparicion } from '../hooks/useAparicion'
import type { Cifras } from '../lib/cifras'

interface PropsCifrasCenso {
  estado: 'cargando' | 'listo' | 'error'
  cifras: Cifras | null
  onReintentar: () => void
}

// Orden en que se muestran las cifras y el texto de cada una
const CIFRAS_EN_ORDEN = [
  'totalArboles',
  'sectores',
  'especiesIdentificadas',
] as const satisfies readonly (keyof Cifras)[]

// «El censo hoy»: 3 cifras que salen de la API, con esqueleto mientras cargan y error con reintento.
export function CifrasCenso({ estado, cifras, onReintentar }: PropsCifrasCenso) {
  const idTitulo = useId()
  const [anclarAparicion, claseAparicion] = useAparicion('alEntrar')
  const conTransicion = useEnlaceConTransicion()
  return (
    <section
      ref={anclarAparicion}
      className={`inicio-cifras ${claseAparicion}`}
      aria-labelledby={idTitulo}
    >
      <div className="inicio-cifras__contenido">
        <h2 id={idTitulo} className="inicio-cifras__titulo">
          {TEXTOS_INICIO.tituloCifras}
        </h2>
        {estado === 'listo' && cifras !== null && (
          <ul className="inicio-cifras__lista" role="list">
            {CIFRAS_EN_ORDEN.map((clave) => (
              <li key={clave} className="inicio-cifra">
                <span className="inicio-cifra__valor">
                  <ConteoAnimado valor={cifras[clave]} />
                </span>
                <span className="inicio-cifra__etiqueta">
                  {TEXTOS_INICIO.cifras[clave].etiqueta}
                </span>
                <span className="inicio-cifra__nota">{TEXTOS_INICIO.cifras[clave].nota}</span>
              </li>
            ))}
          </ul>
        )}
        {estado === 'listo' && cifras !== null && (
          <Link className="inicio-cifras__enlace" to={RUTAS.cifras} onClick={conTransicion}>
            {TEXTOS_INICIO.verCifras}
          </Link>
        )}
        {estado === 'cargando' && (
          <EstadoCarga
            etiqueta={TEXTOS_INICIO.cargandoCifras}
            forma="cifras"
            cantidad={CANTIDAD_CIFRAS_INICIO}
          />
        )}
        {estado === 'error' && (
          <EstadoError mensaje={TEXTOS_INICIO.errorCifras} onReintentar={onReintentar} />
        )}
      </div>
    </section>
  )
}
