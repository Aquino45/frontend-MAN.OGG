import type { MouseEvent } from 'react'
import { ID_TITULO_ESPECIES, NOMBRE_CAMPUS, TEXTOS_INICIO } from '@/config/constantes'
import fotoCampus from '@/assets/fondo-upeu.jpeg'
import { useAparicion } from '../hooks/useAparicion'
import { EnlaceMapa } from './EnlaceMapa'

interface PropsPortada {
  // Cantidad de sectores que dice la API; null mientras carga (nunca se inventa un número)
  cantidadSectores: number | null
  // Especies distintas de los árboles que dice la API; null mientras carga o si falla (el contador no muestra número)
  totalEspecies: number | null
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

// Contador de especies: muestra solo las especies distintas que salen de los árboles de la API.
function ContadorEspecies({ totalEspecies }: { totalEspecies: number | null }) {
  const textos = TEXTOS_INICIO
  return (
    <div className="inicio-portada__contador" role="group" aria-label={textos.contadorEspecies}>
      <p className="inicio-portada__contador-etiqueta" aria-hidden="true">
        {textos.contadorEspecies}
      </p>
      <p className="inicio-portada__contador-valor" aria-busy={totalEspecies === null}>
        {totalEspecies !== null ? (
          totalEspecies.toLocaleString('es-PE')
        ) : (
          <>
            <span aria-hidden="true">—</span>
            <span className="solo-lectores">{textos.contadorCargando}</span>
          </>
        )}
      </p>
    </div>
  )
}

// Portada de Inicio, estilo banner: la foto del campus, el contador, el h1 único de la página, la
// frase y los botones al mapa y a las especies.
export function Portada({ cantidadSectores, totalEspecies }: PropsPortada) {
  const [anclarAparicion, claseAparicion] = useAparicion('inmediata')
  return (
    <section className="inicio-portada">
      <img className="inicio-portada__foto" src={fotoCampus} alt="" decoding="async" />
      <ContadorEspecies totalEspecies={totalEspecies} />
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
        </div>
      </div>
    </section>
  )
}
