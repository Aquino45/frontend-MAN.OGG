// Mapa sobre la geografía real, en calles o en satélite (Esri): los mismos sectores y árboles del
// mapa ilustrado, dibujados desde las mismas coordenadas del contrato. Los sectores son capas (límite
// continuo si es real y punteado si es provisional) y los árboles, marcadores HTML con el mismo punto
// del ilustrado. Se carga aparte (React.lazy) solo al activar una de las dos vistas, porque MapLibre
// pesa. Los nombres de los sectores son marcadores HTML (el mapa no tiene tipografías de MapLibre).
// Con movimiento reducido la cámara salta en vez de volar. La espera la dibuja quien lo usa: el
// mapa solo avisa su estado. Crear el mapa, vigilar su carga y quitarlo es de `useMapaMapLibre`.
import 'maplibre-gl/dist/maplibre-gl.css'
import { Marker, type GeoJSONSource, type MapMouseEvent } from 'maplibre-gl'
import { useEffect, useRef } from 'react'
import type { ArbolFeature, SectorFeature } from '@/api/cliente'
import { usePideMenosMovimiento } from '@/compartido/usePideMenosMovimiento'
import { ATRIBUTO_TEMA } from '@/config/constantes'
import type { ConfigMapaReal } from '@/config/entorno'
import {
  ATRIBUCION_OSM,
  ATRIBUCION_POR_BASE,
  ENLACE_ATRIBUCION_OSM,
  ENLACE_ATRIBUCION_POR_BASE,
  SATELITE_CAPA_RELLENO,
  SATELITE_CLASE_MARCADOR_ARBOL,
  SATELITE_DURACION_VUELO_MS,
  SATELITE_FUENTE_SECTORES,
  SATELITE_MARGEN_CAMPUS_PX,
  SATELITE_MARGEN_SECTOR_PX,
  SATELITE_RADIO_PUNTO_PX,
  SATELITE_TOLERANCIA_CLIC_PX,
  TEXTOS_SATELITE,
  type BaseMapaReal,
  type EstadoMapaReal,
} from '@/config/satelite'
import { useMapaMapLibre } from '../hooks/useMapaMapLibre'
import { arbolMasCercano, type PosicionEnPantalla } from '../lib/arbolCercano'
import {
  coleccionSectores,
  limitesDeSector,
  limitesDeSectores,
  posicionEtiqueta,
  type Limites,
} from '../lib/geojsonSatelite'
import { puntosDeArboles } from '../lib/puntosDeArboles'
import { agregarCapas, aplicarColores, coloresActuales } from './capasMapaReal'
import { ErrorMapaReal } from './ErrorMapaReal'
import { MarcadoresArboles } from './MarcadoresArboles'

interface PropsMapaReal {
  sectores: readonly SectorFeature[]
  sectorSeleccionado: number | null
  // Árboles del sector abierto, con el mismo resaltado que la lista del panel
  arboles?: readonly ArbolFeature[]
  arbolResaltado?: string | null
  // Especie seleccionada en la lista: sus árboles se dibujan como estrella
  claveEspecie?: string | null
  config: ConfigMapaReal
  // Qué se ve debajo de los sectores: las calles o la foto satelital
  base: BaseMapaReal
  onSeleccionar: (sectorId: number) => void
  onAbrirArbol: (codigo: string) => void
  onResaltarArbol?: (codigo: string | null) => void
  // Avisa «cargando» cada vez que el mapa se crea, «listo» cuando cargó y «fallo» si no pudo
  onCambioDeEstado?: (estado: EstadoMapaReal) => void
  // Salida del error: pasar al mapa ilustrado, que no depende de teselas
  onVerIlustrado?: () => void
}

const SIN_ARBOLES: readonly ArbolFeature[] = []
const SIN_ACCION = () => {}
// Hasta dónde llega el clic alrededor de un árbol: su radio más el margen para el dedo
const ALCANCE_CLIC_ARBOL_PX = SATELITE_RADIO_PUNTO_PX + SATELITE_TOLERANCIA_CLIC_PX

// El clic de un marcador también le llega al mapa, porque el marcador cuelga de su contenedor
function naceEnUnMarcadorDeArbol(objetivo: EventTarget | null | undefined): boolean {
  return (
    objetivo instanceof Element && objetivo.closest(`.${SATELITE_CLASE_MARCADOR_ARBOL}`) !== null
  )
}

// Qué encuadra el mapa: el sector abierto, o todo el campus
function encuadreDe(
  sectores: readonly SectorFeature[],
  sectorSeleccionado: number | null,
): { limites: Limites; margenPx: number } | null {
  const delSector =
    sectorSeleccionado !== null ? limitesDeSector(sectores, sectorSeleccionado) : null
  const limites = delSector ?? limitesDeSectores(sectores)
  if (!limites) return null
  return { limites, margenPx: delSector ? SATELITE_MARGEN_SECTOR_PX : SATELITE_MARGEN_CAMPUS_PX }
}

export default function MapaReal({
  sectores,
  sectorSeleccionado,
  arboles = SIN_ARBOLES,
  arbolResaltado = null,
  claveEspecie = null,
  config,
  base,
  onSeleccionar,
  onAbrirArbol,
  onResaltarArbol = SIN_ACCION,
  onCambioDeEstado = SIN_ACCION,
  onVerIlustrado = SIN_ACCION,
}: PropsMapaReal) {
  const pideMenosMovimiento = usePideMenosMovimiento()
  // El mapa solo se recrea si cambia la dirección o la clave, no porque llegue otro objeto igual.
  // Solo el satélite lleva clave; las calles no la piden. Nace ya encuadrado, así pide solo las
  // teselas que se van a ver.
  const { contenedor, mapa, fallo, reintentar } = useMapaMapLibre({
    urlTeselas: config.urlsTeselas[base],
    clave: base === 'satelite' ? config.clave : null,
    encuadreInicial: encuadreDe(sectores, sectorSeleccionado),
    onCambioDeEstado,
  })

  // Lo que el mapa consulta al hacer clic vive en refs para no volver a registrar sus escuchas.
  const alSeleccionar = useRef(onSeleccionar)
  const alAbrirArbol = useRef(onAbrirArbol)
  const arbolesActuales = useRef(arboles)
  useEffect(() => {
    alSeleccionar.current = onSeleccionar
    alAbrirArbol.current = onAbrirArbol
    arbolesActuales.current = arboles
  })

  // Capas de los sectores, con colores de los tokens: si cambia el tema, se vuelven a leer.
  useEffect(() => {
    if (!mapa) return
    agregarCapas(mapa, coloresActuales())
    const vigilante = new MutationObserver(() => aplicarColores(mapa, coloresActuales()))
    vigilante.observe(document.documentElement, {
      attributes: true,
      attributeFilter: [ATRIBUTO_TEMA],
    })
    return () => vigilante.disconnect()
  }, [mapa])

  useEffect(() => {
    const fuente = mapa?.getSource<GeoJSONSource>(SATELITE_FUENTE_SECTORES)
    fuente?.setData(coleccionSectores(sectores, sectorSeleccionado))
  }, [mapa, sectores, sectorSeleccionado])

  // Clic y puntero: un árbol cercano se abre, un sector se selecciona
  useEffect(() => {
    if (!mapa) return
    // Un punto chico se acierta también con el dedo: vale el árbol más cercano dentro del alcance
    const arbolCercaDe = (puntero: PosicionEnPantalla) =>
      arbolMasCercano(
        puntero,
        puntosDeArboles(arbolesActuales.current).map(({ arbol, posicion }) => {
          const enPantalla = mapa.project([posicion[0], posicion[1]])
          return { codigo: arbol.codigo, x: enPantalla.x, y: enPantalla.y }
        }),
        ALCANCE_CLIC_ARBOL_PX,
      )
    const sectorEn = (puntero: PosicionEnPantalla) =>
      mapa.queryRenderedFeatures([puntero.x, puntero.y], { layers: [SATELITE_CAPA_RELLENO] })[0]
        ?.properties?.id
    const alHacerClic = (evento: MapMouseEvent) => {
      // Ese clic ya lo atendió el punto del árbol
      if (naceEnUnMarcadorDeArbol(evento.originalEvent?.target)) return
      const codigo = arbolCercaDe(evento.point)
      if (codigo !== null) return alAbrirArbol.current(codigo)
      const sectorId = sectorEn(evento.point)
      if (typeof sectorId === 'number') alSeleccionar.current(sectorId)
    }
    const alMoverElPuntero = (evento: MapMouseEvent) => {
      const hayAlgo = arbolCercaDe(evento.point) !== null || sectorEn(evento.point) !== undefined
      mapa.getCanvas().style.cursor = hayAlgo ? 'pointer' : ''
    }
    mapa.on('click', alHacerClic)
    mapa.on('mousemove', alMoverElPuntero)
    return () => {
      mapa.off('click', alHacerClic)
      mapa.off('mousemove', alMoverElPuntero)
    }
  }, [mapa])

  // Nombres de los sectores sobre la foto (decorativos: los botones de abajo ya los nombran)
  useEffect(() => {
    if (!mapa) return
    const marcadores = sectores.map((sector) => {
      const elemento = document.createElement('span')
      // Sobre las calles (fondo claro) el nombre va oscuro con halo claro; sobre la foto, al revés
      elemento.className = `mapa-satelite__etiqueta mapa-satelite__etiqueta--${base}`
      elemento.setAttribute('aria-hidden', 'true')
      elemento.textContent = sector.properties.nombre
      return new Marker({ element: elemento }).setLngLat(posicionEtiqueta(sector)).addTo(mapa)
    })
    return () => marcadores.forEach((marcador) => marcador.remove())
  }, [mapa, sectores, base])

  // Encuadre: todo el campus, o el sector abierto. Con movimiento reducido, la cámara salta.
  useEffect(() => {
    const encuadre = mapa ? encuadreDe(sectores, sectorSeleccionado) : null
    if (!mapa || !encuadre) return
    // Al abrir un sector el panel le quita ancho al mapa: se vuelve a medir antes de encuadrar
    mapa.resize()
    const { limites, margenPx: padding } = encuadre
    if (pideMenosMovimiento) {
      const camara = mapa.cameraForBounds(limites, { padding })
      if (camara) mapa.jumpTo(camara)
    } else {
      mapa.fitBounds(limites, { padding, duration: SATELITE_DURACION_VUELO_MS })
    }
  }, [mapa, sectores, sectorSeleccionado, pideMenosMovimiento])

  if (fallo) {
    return (
      <ErrorMapaReal
        base={base}
        causa={fallo}
        onReintentar={reintentar}
        onVerIlustrado={onVerIlustrado}
      />
    )
  }

  return (
    <div className="mapa-satelite">
      <div className="mapa-satelite__marco">
        <div
          ref={contenedor}
          className="mapa-satelite__lienzo"
          role="region"
          aria-label={TEXTOS_SATELITE.etiquetaMapa[base]}
        />
      </div>
      {mapa && sectorSeleccionado !== null && arboles.length > 0 && (
        <MarcadoresArboles
          key={sectorSeleccionado}
          mapa={mapa}
          sectorId={sectorSeleccionado}
          arboles={arboles}
          codigoResaltado={arbolResaltado}
          claveEspecie={claveEspecie}
          onResaltar={onResaltarArbol}
          onAbrir={onAbrirArbol}
        />
      )}
      <p className="mapa-satelite__atribucion">
        {TEXTOS_SATELITE.atribucionEtiqueta}:{' '}
        <a href={ENLACE_ATRIBUCION_POR_BASE[base]} target="_blank" rel="noreferrer">
          {ATRIBUCION_POR_BASE[base]}
        </a>
        {/* En el satélite el crédito de OpenStreetMap es el de los contornos de los sectores */}
        {base === 'satelite' && (
          <>
            {' · '}
            {TEXTOS_SATELITE.contornos}{' '}
            <a href={ENLACE_ATRIBUCION_OSM} target="_blank" rel="noreferrer">
              {ATRIBUCION_OSM}
            </a>
          </>
        )}
      </p>
      <nav aria-label={TEXTOS_SATELITE.listaSectores}>
        <ul className="mapa-satelite__sectores">
          {sectores.map((sector) => (
            <li key={sector.id}>
              <button
                type="button"
                className="boton boton--secundario"
                aria-pressed={sector.id === sectorSeleccionado}
                onClick={() => onSeleccionar(sector.id)}
              >
                {sector.properties.nombre}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
