// Los árboles del sector abierto sobre Calles y Satélite: un marcador HTML de MapLibre por árbol
// con ubicación, y dentro de cada uno el mismo punto del mapa ilustrado, montado con React. MapLibre
// mueve el elemento del marcador (le escribe la posición y la opacidad); el punto, que es su hijo,
// conserva sus clases, sus animaciones y su foco.
import { Marker, type Map as MapaMapLibre } from 'maplibre-gl'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import type { ArbolFeature } from '@/api/cliente'
import { MAPA_ESCALA_ESTRELLA } from '@/config/constantes'
import { SATELITE_CLASE_MARCADOR_ARBOL, SATELITE_RADIO_PUNTO_PX } from '@/config/satelite'
import { useCascadaDeSector } from '../hooks/useCascadaDeSector'
import { puntosDeArboles, type PuntoDeArbol } from '../lib/puntosDeArboles'
import { PuntoArbol } from './PuntoArbol'

interface PropsComunes {
  mapa: MapaMapLibre
  codigoResaltado: string | null
  onResaltar: (codigo: string | null) => void
  onAbrir: (codigo: string) => void
}

interface PropsMarcadoresArboles extends PropsComunes {
  // Sector al que pertenecen los árboles: la cascada es la primera vez que se entra en él
  sectorId: number
  arboles: readonly ArbolFeature[]
  // Especie seleccionada en la lista: sus árboles se dibujan como estrella
  claveEspecie: string | null
}

function crearElementoDelMarcador(): HTMLDivElement {
  const elemento = document.createElement('div')
  elemento.className = SATELITE_CLASE_MARCADOR_ARBOL
  return elemento
}

function MarcadorArbol({
  mapa,
  punto,
  conCascada,
  codigoResaltado,
  onResaltar,
  onAbrir,
}: PropsComunes & { punto: PuntoDeArbol; conCascada: boolean }) {
  const [elemento] = useState(crearElementoDelMarcador)
  const [longitud, latitud] = punto.posicion
  useEffect(() => {
    const marcador = new Marker({ element: elemento }).setLngLat([longitud, latitud]).addTo(mapa)
    return () => {
      marcador.remove()
    }
  }, [mapa, elemento, longitud, latitud])

  // El lienzo mide lo que mide su dibujo: el diámetro del punto, o el lado de la estrella
  const lado = SATELITE_RADIO_PUNTO_PX * 2 * (punto.deEspecieResaltada ? MAPA_ESCALA_ESTRELLA : 1)
  return createPortal(
    <svg
      className={`${SATELITE_CLASE_MARCADOR_ARBOL}__lienzo`}
      width={lado}
      height={lado}
      viewBox={`0 0 ${lado} ${lado}`}
    >
      <PuntoArbol
        arbol={punto.arbol}
        centro={{ x: lado / 2, y: lado / 2 }}
        radio={SATELITE_RADIO_PUNTO_PX}
        paso={punto.paso}
        conCascada={conCascada}
        resaltado={punto.arbol.codigo === codigoResaltado}
        deEspecieResaltada={punto.deEspecieResaltada}
        onResaltar={onResaltar}
        onAbrir={onAbrir}
      />
    </svg>,
    elemento,
  )
}

export function MarcadoresArboles({
  sectorId,
  arboles,
  claveEspecie,
  ...comunes
}: PropsMarcadoresArboles) {
  const conCascada = useCascadaDeSector(sectorId)
  return puntosDeArboles(arboles, claveEspecie).map((punto) => (
    <MarcadorArbol key={punto.arbol.codigo} punto={punto} conCascada={conCascada} {...comunes} />
  ))
}
