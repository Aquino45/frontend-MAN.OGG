// Doble de MapLibre para los tests: jsdom no tiene WebGL, así que el mapa y los marcadores se
// reemplazan por unos falsos que anotan lo que se les pide y dejan disparar sus eventos.
// Se usa con `vi.mock('maplibre-gl', async () => (await import('./mapLibreFalso')).moduloFalso)`.
import { vi } from 'vitest'

type Manejador = (evento: unknown) => void

// Cuántos píxeles de pantalla mide un grado en el mapa falso (los árboles de un sector quedan a
// decenas de píxeles entre sí, como en el mapa de verdad)
export const PIXELES_POR_GRADO_FALSOS = 1_000_000

export class MapaFalso {
  static instancias: MapaFalso[] = []
  static fallarAlCrear = false
  opciones: Record<string, unknown>
  // Donde MapLibre cuelga los marcadores: aquí, el mismo elemento que recibe el mapa
  contenedor: HTMLElement
  manejadores = new Map<string, Manejador[]>()
  capas: string[] = []
  fuentes: string[] = []
  definiciones: Record<string, Record<string, unknown>> = {}
  imagenes: string[] = []
  pintura: Record<string, unknown> = {}
  datos: Record<string, unknown> = {}
  camara: string[] = []
  consultas: Record<string, unknown[]> = {}
  recargas: string[][] = []
  removido = false
  constructor(opciones: Record<string, unknown>) {
    if (MapaFalso.fallarAlCrear) throw new Error('sin WebGL')
    this.opciones = opciones
    this.contenedor = opciones.container as HTMLElement
    MapaFalso.instancias.push(this)
  }
  on(evento: string, manejador: Manejador) {
    this.manejadores.set(evento, [...(this.manejadores.get(evento) ?? []), manejador])
  }
  off(evento: string, manejador: Manejador) {
    const restantes = (this.manejadores.get(evento) ?? []).filter((otro) => otro !== manejador)
    this.manejadores.set(evento, restantes)
  }
  disparar(evento: string, carga: unknown = {}) {
    this.manejadores.get(evento)?.forEach((manejador) => manejador(carga))
  }
  // Cuántas escuchas tiene registradas el mapa para un evento
  escuchas(evento: string) {
    return this.manejadores.get(evento)?.length ?? 0
  }
  addSource(id: string) {
    this.fuentes.push(id)
    this.datos[id] = null
  }
  addLayer(capa: { id: string }) {
    this.capas.push(capa.id)
    this.definiciones[capa.id] = capa
  }
  addImage(id: string) {
    this.imagenes.push(id)
  }
  getSource(id: string) {
    return {
      setData: (datos: unknown) => (this.datos[id] = datos),
      // Volver a poner las teselas de una fuente es la forma de pedir de nuevo las que fallaron
      setTiles: (teselas: string[]) => this.recargas.push(teselas),
    }
  }
  setPaintProperty(capa: string, propiedad: string, valor: unknown) {
    this.pintura[`${capa}.${propiedad}`] = valor
  }
  queryRenderedFeatures(_punto: unknown, { layers }: { layers: string[] }) {
    return this.consultas[layers[0]] ?? []
  }
  // En los tests la pantalla sale directo de la geografía: la longitud es la x y la latitud la y
  project([longitud, latitud]: [number, number]) {
    return { x: longitud * PIXELES_POR_GRADO_FALSOS, y: latitud * PIXELES_POR_GRADO_FALSOS }
  }
  resize() {
    this.camara.push('resize')
  }
  cameraForBounds() {
    return { center: [0, 0], zoom: 5 }
  }
  jumpTo() {
    this.camara.push('jumpTo')
  }
  fitBounds() {
    this.camara.push('fitBounds')
  }
  getCanvas() {
    return document.createElement('canvas')
  }
  remove() {
    this.removido = true
  }
}

export interface RegistroDeMarcador {
  elemento: HTMLElement
  texto: string
  posicion: [number, number]
  removido: boolean
}

export class MarcadorFalso {
  static creados: RegistroDeMarcador[] = []
  registro: RegistroDeMarcador
  constructor({ element }: { element: HTMLElement }) {
    this.registro = {
      elemento: element,
      texto: element.textContent ?? '',
      posicion: [0, 0],
      removido: false,
    }
    MarcadorFalso.creados.push(this.registro)
  }
  setLngLat(posicion: [number, number]) {
    this.registro.posicion = posicion
    return this
  }
  addTo(mapa: { contenedor?: HTMLElement }) {
    mapa.contenedor?.appendChild(this.registro.elemento)
    return this
  }
  remove() {
    this.registro.removido = true
    this.registro.elemento.remove()
    return this
  }
}

export const ponerTrabajador = vi.fn()

export const moduloFalso = { Map: MapaFalso, Marker: MarcadorFalso, setWorkerUrl: ponerTrabajador }

export function reiniciarMapLibreFalso() {
  MapaFalso.instancias = []
  MapaFalso.fallarAlCrear = false
  MarcadorFalso.creados = []
}

export const ultimoMapa = () => MapaFalso.instancias[MapaFalso.instancias.length - 1]

// Los mapas creados que todavía no se quitaron
export const mapasVivos = () => MapaFalso.instancias.filter((mapa) => !mapa.removido)
