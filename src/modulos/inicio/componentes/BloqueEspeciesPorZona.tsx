import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { EstadoCarga } from '@/compartido/EstadoCarga'
import { EstadoError } from '@/compartido/EstadoError'
import { EstadoVacio } from '@/compartido/EstadoVacio'
import { SelloDemo } from '@/compartido/SelloDemo'
import { useEnlaceConTransicion } from '@/compartido/useEnlaceConTransicion'
import { useVisibleUnaVez } from '@/compartido/useVisibleUnaVez'
import {
  ESPECIES_PASOS_ESCALONADO,
  ID_TITULO_ESPECIES,
  PARAMETROS_URL,
  RUTAS,
  TEXTOS_INICIO,
} from '@/config/constantes'
import type { EspeciePrincipal, ZonaConEspecies } from '@/compartido/especiesPorZona'

interface PropsBloqueEspeciesPorZona {
  estado: 'cargando' | 'listo' | 'error'
  zonas: readonly ZonaConEspecies[]
  onReintentar: () => void
}

interface PropsGrupo {
  titulo: string
  especies: readonly EspeciePrincipal[]
  conSello?: boolean
}

function GrupoDeEspecies({ titulo, especies, conSello = false }: PropsGrupo) {
  if (especies.length === 0) return null
  return (
    <div className="zona-tarjeta__grupo" role="group" aria-label={titulo}>
      <p className="zona-tarjeta__grupo-titulo" aria-hidden="true">
        {titulo}
        {conSello && <SelloDemo />}
      </p>
      <ul className="zona-tarjeta__especies" role="list">
        {especies.map((especie) => (
          <li key={especie.clave} className="zona-especie">
            <span className="zona-especie__nombre">
              {especie.nombreComun ?? especie.nombreCientifico}
            </span>
            {especie.nombreComun && especie.nombreCientifico && (
              <span className="zona-especie__cientifico">{especie.nombreCientifico}</span>
            )}
            <span className="zona-especie__cantidad">
              {especie.cantidad}{' '}
              {especie.cantidad === 1
                ? TEXTOS_INICIO.especies.ejemplar
                : TEXTOS_INICIO.especies.ejemplares}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function TarjetaDeZona({ zona }: { zona: ZonaConEspecies }) {
  const conTransicion = useEnlaceConTransicion()
  const consulta = new URLSearchParams({ [PARAMETROS_URL.sector]: String(zona.sectorId) })
  return (
    <div className="zona-tarjeta">
      <h3 className="zona-tarjeta__nombre">{zona.nombreSector}</h3>
      <GrupoDeEspecies titulo={TEXTOS_INICIO.especies.deCampo} especies={zona.deCampo} />
      <GrupoDeEspecies
        titulo={TEXTOS_INICIO.especies.deEjemplo}
        especies={zona.deEjemplo}
        conSello
      />
      <Link
        className="boton boton--secundario zona-tarjeta__enlace"
        to={`${RUTAS.mapa}?${consulta.toString()}`}
        onClick={conTransicion}
        aria-label={`${TEXTOS_INICIO.especies.verSector}: ${zona.nombreSector}`}
      >
        {TEXTOS_INICIO.especies.verSector}
      </Link>
    </div>
  )
}

// «Especies principales por zona»: por especie y zona, sin enlaces a árboles individuales.
// El título está siempre, también con carga, error o vacío: a él apunta «Ver especies por zona».
export function BloqueEspeciesPorZona({ estado, zonas, onReintentar }: PropsBloqueEspeciesPorZona) {
  const [anclarLista, listaVisible] = useVisibleUnaVez<HTMLUListElement>()
  return (
    <section className="inicio-especies" aria-labelledby={ID_TITULO_ESPECIES}>
      <div className="inicio-especies__contenido">
        <h2 id={ID_TITULO_ESPECIES} className="inicio-especies__titulo" tabIndex={-1}>
          {TEXTOS_INICIO.tituloEspecies}
        </h2>
        {estado === 'cargando' && (
          <EstadoCarga etiqueta={TEXTOS_INICIO.cargandoEspecies} forma="tarjeta" />
        )}
        {estado === 'error' && (
          <EstadoError mensaje={TEXTOS_INICIO.errorEspecies} onReintentar={onReintentar} />
        )}
        {estado === 'listo' && zonas.length === 0 && (
          <EstadoVacio mensaje={TEXTOS_INICIO.sinEspecies} />
        )}
        {estado === 'listo' && zonas.length > 0 && (
          <ul
            ref={anclarLista}
            className="inicio-especies__lista"
            role="list"
            data-visible={listaVisible}
          >
            {zonas.map((zona, indice) => (
              <li
                key={zona.sectorId}
                className="inicio-especies__item"
                aria-label={zona.nombreSector}
                style={{ '--indice': Math.min(indice, ESPECIES_PASOS_ESCALONADO) } as CSSProperties}
              >
                <TarjetaDeZona zona={zona} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
