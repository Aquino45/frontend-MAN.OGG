// Mapa sobre la geografía real, en calles o en satélite (Esri): los mismos sectores y árboles del
// mapa ilustrado, dibujados desde las mismas coordenadas del contrato. Los sectores son capas (límite
// continuo si es real y punteado si es provisional) y los árboles, marcadores HTML con el mismo punto
// del ilustrado. Se carga aparte (React.lazy) solo al activar una de las dos vistas, porque MapLibre
// pesa. Los nombres de los sectores son marcadores HTML (el mapa no tiene tipografías de MapLibre).
// Con movimiento reducido la cámara salta en vez de volar. La espera la dibuja quien lo usa: el
// mapa solo avisa su estado.
import 'maplibre-gl/dist/maplibre-gl.css'
import { Map as MapaMapLibre, Marker, setWorkerUrl, type GeoJSONSource } from 'maplibre-gl'
// MapLibre busca su worker junto a su propio archivo, y ahí no existe una vez empaquetado: se le da
// el worker ya empaquetado por Vite.
import urlTrabajadorMapLibre from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { useEffect, useRef, useState } from 'react'
import type { ArbolFeature, SectorFeature } from '@/api/cliente'
import { EstadoError } from '@/compartido/EstadoError'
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
  SATELITE_ZOOM_MAXIMO,
  TEXTOS_SATELITE,
  type BaseMapaReal,
  type EstadoMapaReal,
} from '@/config/satelite'
import { arbolMasCercano, type PosicionEnPantalla } from '../lib/arbolCercano'
import {
  coleccionSectores,
  limitesDeSector,
  limitesDeSectores,
  posicionEtiqueta,
} from '../lib/geojsonSatelite'
import { puntosDeArboles } from '../lib/puntosDeArboles'
import { agregarCapas, aplicarColores, coloresActuales, estiloDeLaBase } from './capasMapaReal'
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
}: PropsMapaReal) {
  // El mapa solo se recrea si cambia la dirección o la clave, no porque llegue otro objeto igual
  // Solo el satélite lleva clave; las calles no la piden
  const clave = base === 'satelite' ? config.clave : null
  const urlTeselas = config.urlsTeselas[base]
  const contenedor = useRef<HTMLDivElement>(null)
  // El mapa ya cargado (null mientras carga): sobre él van los sectores, los nombres y los árboles
  const [mapa, setMapa] = useState<MapaMapLibre | null>(null)
  const [fallo, setFallo] = useState(false)
  const [intento, setIntento] = useState(0)
  const pideMenosMovimiento = usePideMenosMovimiento()

  // Lo que el mapa consulta al hacer clic vive en refs para no recrearlo cuando cambia.
  const alSeleccionar = useRef(onSeleccionar)
  const alAbrirArbol = useRef(onAbrirArbol)
  const alCambiarDeEstado = useRef(onCambioDeEstado)
  const arbolesActuales = useRef(arboles)
  useEffect(() => {
    alSeleccionar.current = onSeleccionar
    alAbrirArbol.current = onAbrirArbol
    alCambiarDeEstado.current = onCambioDeEstado
    arbolesActuales.current = arboles
  })

  useEffect(() => {
    const elemento = contenedor.current
    if (!elemento) return
    alCambiarDeEstado.current('cargando')
    let nuevo: MapaMapLibre
    setWorkerUrl(urlTrabajadorMapLibre)
    const avisarFallo = () => {
      setFallo(true)
      alCambiarDeEstado.current('fallo')
    }
    try {
      nuevo = new MapaMapLibre({
        container: elemento,
        style: estiloDeLaBase({ urlTeselas, clave }),
        attributionControl: false,
        maxZoom: SATELITE_ZOOM_MAXIMO,
      })
    } catch {
      // Sin WebGL el mapa no se puede crear: se avisa fuera del efecto y se ofrece reintentar.
      queueMicrotask(avisarFallo)
      return
    }
    let cargado = false
    nuevo.on('load', () => {
      cargado = true
      agregarCapas(nuevo, coloresActuales())
      setMapa(nuevo)
      alCambiarDeEstado.current('listo')
    })
    nuevo.on('error', () => {
      if (!cargado) avisarFallo()
    })
    // Un punto chico se acierta también con el dedo: vale el árbol más cercano dentro del alcance
    const arbolCercaDe = (puntero: PosicionEnPantalla) =>
      arbolMasCercano(
        puntero,
        puntosDeArboles(arbolesActuales.current).map(({ arbol, posicion }) => {
          const enPantalla = nuevo.project([posicion[0], posicion[1]])
          return { codigo: arbol.codigo, x: enPantalla.x, y: enPantalla.y }
        }),
        ALCANCE_CLIC_ARBOL_PX,
      )
    const sectorEn = (puntero: PosicionEnPantalla) =>
      nuevo.queryRenderedFeatures([puntero.x, puntero.y], { layers: [SATELITE_CAPA_RELLENO] })[0]
        ?.properties?.id
    nuevo.on('click', (evento) => {
      // Ese clic ya lo atendió el punto del árbol
      if (naceEnUnMarcadorDeArbol(evento.originalEvent?.target)) return
      const codigo = arbolCercaDe(evento.point)
      if (codigo !== null) return alAbrirArbol.current(codigo)
      const sectorId = sectorEn(evento.point)
      if (typeof sectorId === 'number') alSeleccionar.current(sectorId)
    })
    nuevo.on('mousemove', (evento) => {
      const hayAlgo = arbolCercaDe(evento.point) !== null || sectorEn(evento.point) !== undefined
      nuevo.getCanvas().style.cursor = hayAlgo ? 'pointer' : ''
    })
    // Los colores salen de los tokens: si cambia el tema, se vuelven a leer.
    const vigilante = new MutationObserver(() => {
      if (cargado) aplicarColores(nuevo, coloresActuales())
    })
    vigilante.observe(document.documentElement, {
      attributes: true,
      attributeFilter: [ATRIBUTO_TEMA],
    })
    return () => {
      vigilante.disconnect()
      nuevo.remove()
      setMapa(null)
    }
  }, [urlTeselas, clave, intento])

  useEffect(() => {
    const fuente = mapa?.getSource<GeoJSONSource>(SATELITE_FUENTE_SECTORES)
    fuente?.setData(coleccionSectores(sectores, sectorSeleccionado))
  }, [mapa, sectores, sectorSeleccionado])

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
    if (!mapa) return
    const limites =
      (sectorSeleccionado !== null ? limitesDeSector(sectores, sectorSeleccionado) : null) ??
      limitesDeSectores(sectores)
    if (!limites) return
    // Al abrir un sector el panel le quita ancho al mapa: se vuelve a medir antes de encuadrar
    mapa.resize()
    const padding =
      sectorSeleccionado !== null ? SATELITE_MARGEN_SECTOR_PX : SATELITE_MARGEN_CAMPUS_PX
    if (pideMenosMovimiento) {
      const camara = mapa.cameraForBounds(limites, { padding })
      if (camara) mapa.jumpTo(camara)
    } else {
      mapa.fitBounds(limites, { padding, duration: SATELITE_DURACION_VUELO_MS })
    }
  }, [mapa, sectores, sectorSeleccionado, pideMenosMovimiento])

  if (fallo) {
    return (
      <EstadoError
        mensaje={`${TEXTOS_SATELITE.errorTitulo[base]} ${TEXTOS_SATELITE.errorAyuda}`}
        onReintentar={() => {
          setFallo(false)
          setIntento((anterior) => anterior + 1)
        }}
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
