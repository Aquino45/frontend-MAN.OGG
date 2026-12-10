// Mapa ilustrado: un trazado por sector, con su nombre y glifos decorativos.
// No pide datos: recibe los sectores y el estado de la interacción por props.
import { useMemo, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import type { ArbolFeature, ConteoFila, SectorFeature } from '@/api/cliente'
import { conteoDeSector } from '@/compartido/conteos'
import {
  MAPA_DURACION_ENTRADA_MS,
  MAPA_RADIO_PUNTO,
  MAPA_TAMANO_GLIFO,
  SECTOR_VARIABLE_COLOR,
  TEXTOS_MAPA,
} from '@/config/constantes'
import { useRecuadroAnimado } from '../hooks/useRecuadroAnimado'
import { variableColorDeSector } from '../lib/colorSector'
import { proyectarSectores } from '../lib/proyectar'
import { nombreAccesibleSector } from '../lib/textosSector'
import { GlifoArbol, type FormaGlifo } from './GlifoArbol'
import { sectoresParaLeyenda } from '../lib/leyendaSectores'
import { LeyendaMapa } from './LeyendaMapa'
import { PuntosArboles } from './PuntosArboles'

const TECLAS_SELECCION = new Set(['Enter', ' '])
const PUNTERO_TACTIL = 'touch'

interface PropsMapaSectores {
  sectores: readonly SectorFeature[]
  // Filas de /conteos: de ahí sale el total de cada sector en su nombre accesible; null mientras cargan o si fallan
  filasConteos?: readonly ConteoFila[] | null
  sectorResaltado: number | null
  sectorSeleccionado: number | null
  formasGlifos: readonly FormaGlifo[]
  onResaltar: (sectorId: number | null) => void
  onSeleccionar: (sectorId: number) => void
  // Árboles del sector seleccionado, que se dibujan como puntos al entrar en él
  arboles?: readonly ArbolFeature[]
  arbolResaltado?: string | null
  // Especie seleccionada en la lista: sus árboles se dibujan como estrella
  claveEspecie?: string | null
  onResaltarArbol?: (codigo: string | null) => void
  onAbrirArbol?: (codigo: string) => void
}

const SIN_ARBOLES: readonly ArbolFeature[] = []
const SIN_CONTEOS = null
const SIN_ACCION = () => {}

export function MapaSectores({
  sectores,
  filasConteos = SIN_CONTEOS,
  sectorResaltado,
  sectorSeleccionado,
  formasGlifos,
  onResaltar,
  onSeleccionar,
  arboles = SIN_ARBOLES,
  arbolResaltado = null,
  claveEspecie = null,
  onResaltarArbol = SIN_ACCION,
  onAbrirArbol = SIN_ACCION,
}: PropsMapaSectores) {
  const proyeccion = useMemo(() => proyectarSectores(sectores), [sectores])
  const mapaCompleto = useMemo(
    () => ({ x: 0, y: 0, ancho: proyeccion.ancho, alto: proyeccion.alto }),
    [proyeccion],
  )
  const recuadroObjetivo =
    proyeccion.sectores.find((sector) => sector.id === sectorSeleccionado)?.recuadro ?? mapaCompleto
  // El zoom escribe el viewBox y --escala-zoom (cuánto se acercó el mapa) directo en el SVG:
  // las etiquetas y los puntos se achican en la misma medida por CSS.
  const refSvg = useRef<SVGSVGElement>(null)
  useRecuadroAnimado(refSvg, recuadroObjetivo, proyeccion.ancho, MAPA_DURACION_ENTRADA_MS)
  // Tipo del puntero que está presionando un sector; null si la interacción es por teclado.
  const punteroEnCurso = useRef<string | null>(null)
  const sectorActivo = sectorResaltado ?? sectorSeleccionado
  const hayProvisionales = sectores.some((sector) => sector.properties.provisional)

  // Reparte las formas sorteadas entre todos los glifos del mapa, en orden.
  const formasPorSector = useMemo(() => {
    let siguiente = 0
    return proyeccion.sectores.map((proyectado) =>
      proyectado.glifos.map(() => formasGlifos[siguiente++ % formasGlifos.length]),
    )
  }, [proyeccion, formasGlifos])

  const alEntrar = (evento: PointerEvent, sectorId: number) => {
    if (evento.pointerType !== PUNTERO_TACTIL) onResaltar(sectorId)
  }
  const alSalir = (evento: PointerEvent) => {
    if (evento.pointerType !== PUNTERO_TACTIL) onResaltar(null)
  }
  const alPresionar = (evento: PointerEvent) => {
    punteroEnCurso.current = evento.pointerType
  }
  const alEnfocar = (sectorId: number) => {
    if (punteroEnCurso.current === null) onResaltar(sectorId)
  }
  // En pantallas táctiles, el primer toque resalta y el segundo selecciona.
  const alHacerClick = (sectorId: number) => {
    const esPrimerToque = punteroEnCurso.current === PUNTERO_TACTIL && sectorResaltado !== sectorId
    punteroEnCurso.current = null
    if (esPrimerToque) onResaltar(sectorId)
    else onSeleccionar(sectorId)
  }
  const alPulsarTecla = (evento: KeyboardEvent, sectorId: number) => {
    if (!TECLAS_SELECCION.has(evento.key)) return
    evento.preventDefault()
    onSeleccionar(sectorId)
  }

  return (
    <figure className="mapa-sectores">
      <svg
        ref={refSvg}
        className={[
          'mapa-sectores__svg',
          sectorActivo !== null && 'mapa-sectores__svg--con-activo',
          sectorSeleccionado !== null && 'mapa-sectores__svg--entrado',
        ]
          .filter(Boolean)
          .join(' ')}
        style={{ aspectRatio: `${proyeccion.ancho} / ${proyeccion.alto}` }}
        role="group"
        aria-label={TEXTOS_MAPA.tituloRegion}
      >
        {proyeccion.sectores.map((proyectado, indice) => {
          const { properties } = sectores[indice]
          const clases = [
            'sector',
            properties.provisional && 'sector--provisional',
            proyectado.id === sectorActivo && 'sector--activo',
            proyectado.id === sectorSeleccionado && 'sector--seleccionado',
          ].filter(Boolean)
          return (
            <g
              key={proyectado.id}
              className={clases.join(' ')}
              data-sector={proyectado.id}
              style={
                { [SECTOR_VARIABLE_COLOR]: variableColorDeSector(proyectado.id) } as CSSProperties
              }
            >
              <path
                className="sector__forma"
                d={proyectado.trazado}
                role="button"
                tabIndex={0}
                aria-label={nombreAccesibleSector(
                  properties,
                  filasConteos === null ? null : conteoDeSector(filasConteos, proyectado.id),
                )}
                aria-pressed={proyectado.id === sectorSeleccionado}
                onPointerEnter={(evento) => alEntrar(evento, proyectado.id)}
                onPointerLeave={alSalir}
                onPointerDown={alPresionar}
                onFocus={() => alEnfocar(proyectado.id)}
                onBlur={() => onResaltar(null)}
                onClick={() => alHacerClick(proyectado.id)}
                onKeyDown={(evento) => alPulsarTecla(evento, proyectado.id)}
              />
              {formasGlifos.length > 0 && proyectado.id !== sectorSeleccionado && (
                <g className="sector__glifos" aria-hidden="true">
                  {proyectado.glifos.map((centro, indiceGlifo) => (
                    <GlifoArbol
                      key={indiceGlifo}
                      forma={formasPorSector[indice][indiceGlifo]}
                      centro={centro}
                      tamano={MAPA_TAMANO_GLIFO}
                    />
                  ))}
                </g>
              )}
              <text
                className="sector__etiqueta"
                x={proyectado.etiqueta.x}
                y={proyectado.etiqueta.y}
                aria-hidden="true"
              >
                {properties.nombre}
              </text>
            </g>
          )
        })}
        {sectorSeleccionado !== null && arboles.length > 0 && (
          <PuntosArboles
            key={sectorSeleccionado}
            sectorId={sectorSeleccionado}
            arboles={arboles}
            proyectarPosicion={proyeccion.proyectarPosicion}
            radio={MAPA_RADIO_PUNTO}
            codigoResaltado={arbolResaltado}
            claveEspecie={claveEspecie}
            onResaltar={onResaltarArbol}
            onAbrir={onAbrirArbol}
          />
        )}
      </svg>
      <LeyendaMapa
        sectores={sectoresParaLeyenda(sectores)}
        hayProvisionales={hayProvisionales}
        hayEspecieResaltada={sectorSeleccionado !== null && claveEspecie !== null}
      />
    </figure>
  )
}
