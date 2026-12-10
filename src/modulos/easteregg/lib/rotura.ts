// Genera la «ventana que se rompe»: fragmentos poligonales que cubren toda la pantalla (coordenadas en % de 0 a 100)
// y las grietas. La rejilla sale de rayos irregulares desde el punto de impacto: un anillo interior (triángulos que
// nacen en el impacto) y uno exterior (hasta el borde, con las esquinas). El azar se inyecta.
import {
  IMPACTO_MARGEN_PCT,
  ROTURA_GIRO_MAX_GRADOS,
  ROTURA_RETARDO_MAX_MS,
} from '@/config/transicionEasterEgg'

export type Punto = [number, number]

export interface FragmentoRotura {
  puntos: Punto[]
  retardoMs: number
  giroGrados: number
  desplazaVw: number
  desplazaVh: number
}

export interface Rotura {
  fragmentos: FragmentoRotura[]
  grietas: Punto[][]
}

const LADO = 100
const PERIMETRO = LADO * 4
const ESQUINAS: Punto[] = [
  [0, 0],
  [LADO, 0],
  [LADO, LADO],
  [0, LADO],
]
// Cuánto se aparta un fragmento de su sitio, en vw / vh
const DESPLAZA_MIN = 1
const DESPLAZA_EXTRA = 2.5
const CAIDA_VH = 2
// Dónde cae el corte entre anillos, como fracción del rayo
const ANILLO_MIN = 0.28
const ANILLO_EXTRA = 0.3
const JITTER_ANGULO = 0.35
const redondear = (valor: number) => Math.round(valor * 100) / 100

// Posición a lo largo del borde (sentido de las agujas del reloj en pantalla) de un punto del borde
function posicionEnBorde([x, y]: Punto): number {
  if (y <= 0) return x
  if (x >= LADO) return LADO + y
  if (y >= LADO) return 3 * LADO - x
  return PERIMETRO - y
}

// El punto del borde donde un rayo desde `origen` con ese ángulo sale de la pantalla
function salidaDelRayo([ox, oy]: Punto, angulo: number): Punto {
  const dx = Math.cos(angulo)
  const dy = Math.sin(angulo)
  const distancias = [
    dx > 0 ? (LADO - ox) / dx : Infinity,
    dx < 0 ? -ox / dx : Infinity,
    dy > 0 ? (LADO - oy) / dy : Infinity,
    dy < 0 ? -oy / dy : Infinity,
  ]
  const distancia = Math.min(...distancias)
  const lado = distancias.indexOf(distancia)
  const x = Math.min(LADO, Math.max(0, ox + dx * distancia))
  const y = Math.min(LADO, Math.max(0, oy + dy * distancia))
  // El punto cae exactamente en el borde que cruza el rayo (sin error de redondeo)
  if (lado === 0) return [LADO, y]
  if (lado === 1) return [0, y]
  return lado === 2 ? [x, LADO] : [x, 0]
}

const entre = (a: Punto, b: Punto, t: number): Punto => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
]

// Las esquinas que quedan estrictamente entre dos posiciones del borde (de la primera a la segunda)
function esquinasEntre(desde: number, hasta: number): Punto[] {
  const fin = hasta > desde ? hasta : hasta + PERIMETRO
  const esquinas: Punto[] = []
  for (let vuelta = 0; vuelta < 2; vuelta++) {
    ESQUINAS.forEach((esquina, indice) => {
      const posicion = indice * LADO + vuelta * PERIMETRO
      if (posicion > desde && posicion < fin) esquinas.push(esquina)
    })
  }
  return esquinas
}

const centroide = (puntos: Punto[]): Punto => [
  puntos.reduce((suma, [x]) => suma + x, 0) / puntos.length,
  puntos.reduce((suma, [, y]) => suma + y, 0) / puntos.length,
]

export function generarRotura(cantidad: number, impacto: Punto, azar: () => number): Rotura {
  const rayos = Math.max(3, Math.floor(cantidad / 2))
  const centro: Punto = [
    Math.min(LADO - IMPACTO_MARGEN_PCT, Math.max(IMPACTO_MARGEN_PCT, impacto[0])),
    Math.min(LADO - IMPACTO_MARGEN_PCT, Math.max(IMPACTO_MARGEN_PCT, impacto[1])),
  ]
  const arranque = azar() * Math.PI * 2
  const salidas = Array.from({ length: rayos }, (_, indice) => {
    const angulo = arranque + ((indice + (azar() * 2 - 1) * JITTER_ANGULO) * Math.PI * 2) / rayos
    return salidaDelRayo(centro, angulo)
  }).sort((a, b) => posicionEnBorde(a) - posicionEnBorde(b))
  const cortes = salidas.map((salida) => entre(centro, salida, ANILLO_MIN + azar() * ANILLO_EXTRA))

  const poligonos: Punto[][] = []
  for (let indice = 0; indice < rayos; indice++) {
    const siguiente = (indice + 1) % rayos
    const esquinas = esquinasEntre(
      posicionEnBorde(salidas[indice]),
      posicionEnBorde(salidas[siguiente]),
    )
    poligonos.push([centro, cortes[indice], cortes[siguiente]])
    poligonos.push([
      cortes[indice],
      salidas[indice],
      ...esquinas,
      salidas[siguiente],
      cortes[siguiente],
    ])
  }

  const centroides = poligonos.map(centroide)
  const distancias = centroides.map(([x, y]) => Math.hypot(x - centro[0], y - centro[1]))
  const minima = Math.min(...distancias)
  const rango = Math.max(...distancias) - minima || 1

  const fragmentos = poligonos.map((puntos, indice) => {
    const [cx, cy] = centroides[indice]
    const largo = Math.hypot(cx - centro[0], cy - centro[1]) || 1
    const fuerza = DESPLAZA_MIN + azar() * DESPLAZA_EXTRA
    return {
      puntos: puntos.map(([x, y]) => [redondear(x), redondear(y)] as Punto),
      retardoMs: Math.round(((distancias[indice] - minima) / rango) * ROTURA_RETARDO_MAX_MS),
      giroGrados: redondear((azar() * 2 - 1) * ROTURA_GIRO_MAX_GRADOS),
      desplazaVw: redondear(((cx - centro[0]) / largo) * fuerza),
      desplazaVh: redondear(((cy - centro[1]) / largo) * fuerza + CAIDA_VH),
    }
  })

  const grietas: Punto[][] = []
  for (let indice = 0; indice < rayos; indice++) {
    const siguiente = (indice + 1) % rayos
    const medio = entre(cortes[indice], salidas[indice], 0.5 + (azar() - 0.5) * 0.3)
    const quiebre: Punto = [medio[0] + (azar() - 0.5) * 4, medio[1] + (azar() - 0.5) * 4]
    grietas.push([centro, cortes[indice], quiebre, salidas[indice]])
    grietas.push([cortes[indice], cortes[siguiente]])
  }
  const dentro = (valor: number) => Math.min(LADO, Math.max(0, valor))
  return {
    fragmentos,
    grietas: grietas.map((linea) =>
      linea.map(([x, y]) => [redondear(dentro(x)), redondear(dentro(y))] as Punto),
    ),
  }
}
