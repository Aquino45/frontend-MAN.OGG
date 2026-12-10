import type { MouseEvent } from 'react'
import { ID_TITULO_ESPECIES, NOMBRE_CAMPUS, TEXTOS_INICIO } from '@/config/constantes'
import { obtenerUrlPanel } from '@/config/entorno'
import fotoCampus from '@/assets/fondo-upeu.jpeg'
import { useAparicion } from '../hooks/useAparicion'
import { EnlaceMapa } from './EnlaceMapa'

interface PropsPortada {
  // Cantidad de sectores que dice la API; null mientras carga (nunca se inventa un número)
  cantidadSectores: number | null
}

function antetitulo(cantidadSectores: number | null): string {
  const partes: string[] = [NOMBRE_CAMPUS, TEXTOS_INICIO.ciudad]
  if (cantidadSectores !== null) {
    const unidad =
      cantidadSectores === 1 ? TEXTOS_INICIO.sectorSingular : TEXTOS_INICIO.sectorPlural
    partes.push(`${cantidadSectores} ${unidad}`)
  }
  return partes.join(' · ')
}

// Lleva el foco al título del bloque de especies (sin anillo: no es interactivo) y baja hasta él.
function irAEspecies(evento: MouseEvent<HTMLAnchorElement>) {
  const titulo = document.getElementById(ID_TITULO_ESPECIES)
  if (titulo === null) return
  evento.preventDefault()
  titulo.focus()
}

// Portada de Inicio, estilo banner: la foto del campus, el h1 único de la página, la
// frase y los botones al mapa y a las especies.
export function Portada({ cantidadSectores }: PropsPortada) {
  const [anclarAparicion, claseAparicion] = useAparicion('inmediata')
  const urlPanel = obtenerUrlPanel()
  return (
    <section className="inicio-portada">
      <img className="inicio-portada__foto" src={fotoCampus} alt="" decoding="async" />
      <div className="inicio-portada__contenido">
        <div ref={anclarAparicion} className={`inicio-portada__texto ${claseAparicion}`}>
          <p className="inicio-portada__antetitulo">{antetitulo(cantidadSectores)}</p>
          <h1 className="inicio-portada__titulo">
            {TEXTOS_INICIO.tituloPortada}
            <span className="inicio-portada__acento">{TEXTOS_INICIO.tituloPortadaAcento}</span>
          </h1>
          <p className="inicio-portada__frase">{TEXTOS_INICIO.frasePortada}</p>
          <div className="inicio-portada__acciones">
            <EnlaceMapa variante="portada" />
            <a
              className="boton boton--secundario"
              href={`#${ID_TITULO_ESPECIES}`}
              onClick={irAEspecies}
            >
              {TEXTOS_INICIO.verEspecies}
            </a>
          </div>
          {urlPanel !== null && (
            <a className="inicio-portada__acceso-panel" href={urlPanel}>
              <svg
                className="inicio-portada__acceso-icono"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <span>{TEXTOS_INICIO.accesoPanel}</span>
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
