// Ciclo de vida del mapa de MapLibre: lo crea, vigila su carga y lo quita. Una falla suelta no lo
// tumba: las teselas que fallan por algo pasajero se vuelven a pedir con espera creciente. Solo es
// fatal lo que no tiene arreglo esperando (sin WebGL, el estilo no carga, la clave rechazada en todas
// las teselas, ninguna tesela tras los reintentos) o pasarse del plazo. Al cambiar de base, fallar o
// salir se quitan el mapa, sus escuchas y los reintentos pendientes: nunca hay dos mapas vivos.
import { Map as MapaMapLibre, setWorkerUrl, type RasterTileSource } from 'maplibre-gl'
// MapLibre busca su worker junto a su propio archivo, y ahí no existe una vez empaquetado: se le da
// el worker ya empaquetado por Vite.
import urlTrabajadorMapLibre from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import {
  SATELITE_FUENTE_IMAGEN,
  SATELITE_PLAZO_CARGA_MS,
  SATELITE_REINTENTOS_TESELAS,
  SATELITE_ZOOM_MAXIMO,
  type EstadoMapaReal,
  type FalloMapaReal,
} from '@/config/satelite'
import {
  clasificarFalloDeTesela,
  esDeTeselaBase,
  esperaDeReintentoMs,
} from '../lib/erroresMapaReal'
import { estiloDeLaBase, teselasDeLaBase } from '../lib/estiloBase'
import type { Limites } from '../lib/geojsonSatelite'

interface OpcionesMapaMapLibre {
  // Dirección de las teselas de la base y su clave (null si la base no la pide)
  urlTeselas: string
  clave: string | null
  // Encuadre con el que nace el mapa, para pedir solo las teselas que se van a ver
  encuadreInicial: { limites: Limites; margenPx: number } | null
  // Avisa «cargando» cada vez que el mapa se crea, «listo» cuando ya muestra algo y «fallo» si no pudo
  onCambioDeEstado: (estado: EstadoMapaReal) => void
}

interface MapaMapLibreVivo {
  // Donde se monta el mapa (no existe mientras se muestra un fallo)
  contenedor: RefObject<HTMLDivElement | null>
  // El mapa ya cargado, o null mientras carga o si falló
  mapa: MapaMapLibre | null
  fallo: FalloMapaReal | null
  reintentar: () => void
}

export function useMapaMapLibre({
  urlTeselas,
  clave,
  encuadreInicial,
  onCambioDeEstado,
}: OpcionesMapaMapLibre): MapaMapLibreVivo {
  const contenedor = useRef<HTMLDivElement>(null)
  const [mapa, setMapa] = useState<MapaMapLibre | null>(null)
  const [intento, setIntento] = useState(0)
  // Cada mapa (una base, un intento) tiene su identidad: un fallo vale solo para el mapa que falló,
  // así pasar a la otra base desde el error la intenta de cero
  const identidad = useMemo(() => ({ urlTeselas, clave, intento }), [urlTeselas, clave, intento])
  const [falloGuardado, setFalloGuardado] = useState<{
    de: object
    causa: FalloMapaReal
  } | null>(null)
  const fallo = falloGuardado?.de === identidad ? falloGuardado.causa : null

  // Lo que el mapa lee al crearse o al avisar vive en refs para no recrearlo cuando cambia
  const alCambiarDeEstado = useRef(onCambioDeEstado)
  const encuadre = useRef(encuadreInicial)
  useEffect(() => {
    alCambiarDeEstado.current = onCambioDeEstado
    encuadre.current = encuadreInicial
  })

  useEffect(() => {
    const elemento = contenedor.current
    if (!elemento) return
    alCambiarDeEstado.current('cargando')
    let vivo = true
    let nuevo: MapaMapLibre | null = null
    let reintentoPendiente: ReturnType<typeof setTimeout> | undefined
    let cargado = false
    let publicado = false
    let sinMasReintentos = false
    const teselas = { buenas: 0, rechazadas: 0, pasajeras: 0, reintentos: 0 }

    // Quita todo lo que el mapa dejó andando; se puede llamar más de una vez
    const soltar = () => {
      vivo = false
      clearTimeout(plazoDeCarga)
      clearTimeout(reintentoPendiente)
      nuevo?.remove()
      nuevo = null
    }
    const fallar = (causa: FalloMapaReal) => {
      if (!vivo) return
      soltar()
      setMapa(null)
      setFalloGuardado({ de: identidad, causa })
      alCambiarDeEstado.current('fallo')
    }

    // Si el mapa no llega a mostrarse en el plazo, se avisa en vez de seguir esperando
    const plazoDeCarga = setTimeout(() => fallar('lento'), SATELITE_PLAZO_CARGA_MS)

    setWorkerUrl(urlTrabajadorMapLibre)
    try {
      nuevo = new MapaMapLibre({
        container: elemento,
        style: estiloDeLaBase({ urlTeselas, clave }),
        attributionControl: false,
        maxZoom: SATELITE_ZOOM_MAXIMO,
        ...(encuadre.current && {
          bounds: encuadre.current.limites,
          fitBoundsOptions: { padding: encuadre.current.margenPx },
        }),
      })
    } catch {
      // Sin WebGL el mapa no se puede crear: se avisa fuera del efecto
      queueMicrotask(() => fallar('sin-webgl'))
      return soltar
    }
    const creado = nuevo

    // El mapa se muestra en cuanto tiene algo que mostrar: su primera tesela, o «load» si ninguna
    // falló (no espera a que terminen todas: en una red lenta se va completando a la vista).
    // Mientras tanto sigue la espera y corre el plazo.
    const publicar = () => {
      const hayAlgoQueMostrar =
        teselas.buenas > 0 || (cargado && teselas.rechazadas + teselas.pasajeras === 0)
      if (!vivo || publicado || !hayAlgoQueMostrar) return
      publicado = true
      clearTimeout(plazoDeCarga)
      setMapa(creado)
      alCambiarDeEstado.current('listo')
    }
    const reintentarTeselas = () => {
      reintentoPendiente = undefined
      teselas.reintentos += 1
      // Volver a poner las mismas teselas hace que MapLibre pida de nuevo las que fallaron
      creado
        .getSource<RasterTileSource>(SATELITE_FUENTE_IMAGEN)
        ?.setTiles(teselasDeLaBase({ urlTeselas, clave }))
    }

    creado.on('load', () => {
      if (!vivo) return
      cargado = true
      // Todas las teselas a la vista terminaron: si ninguna cargó y el servicio las rechazó, es la clave
      const soloRechazos = teselas.buenas === 0 && teselas.pasajeras === 0 && teselas.rechazadas > 0
      if (soloRechazos) fallar('clave')
      else publicar()
    })
    creado.on('data', (evento) => {
      if (!vivo || !esDeTeselaBase(evento)) return
      teselas.buenas += 1
      publicar()
    })
    creado.on('error', (evento) => {
      if (!vivo) return
      if (!esDeTeselaBase(evento)) {
        // Antes de mostrarse, un error que no es de una tesela es el estilo que no carga. Con el
        // mapa ya a la vista se ignora a propósito: no vale tumbar un mapa que se está usando.
        if (!publicado) fallar('otro')
        return
      }
      if (clasificarFalloDeTesela(evento.error) === 'rechazada') {
        // Solo se cuenta: volver a pedirla no la arregla, y si todas terminan así lo decide «load».
        // Con el mapa ya a la vista, una tesela rechazada suelta queda como un hueco.
        teselas.rechazadas += 1
        return
      }
      teselas.pasajeras += 1
      if (reintentoPendiente !== undefined || sinMasReintentos) return
      if (teselas.reintentos >= SATELITE_REINTENTOS_TESELAS) {
        // No quedan reintentos. El error puede ser de una tesela pedida antes del último: se le da
        // a ese reintento una espera más para traer algo antes de decir que no hay conexión.
        sinMasReintentos = true
        reintentoPendiente = setTimeout(() => {
          reintentoPendiente = undefined
          if (teselas.buenas === 0) fallar('sin-conexion')
        }, esperaDeReintentoMs(0))
        return
      }
      reintentoPendiente = setTimeout(reintentarTeselas, esperaDeReintentoMs(teselas.reintentos))
    })

    return () => {
      soltar()
      setMapa(null)
    }
  }, [identidad, urlTeselas, clave])

  const reintentar = useCallback(() => setIntento((anterior) => anterior + 1), [])

  return { contenedor, mapa, fallo, reintentar }
}
