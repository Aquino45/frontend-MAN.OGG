// Las fuentes de la ficha de una especie. La API manda `ficha.fuente` con una fuente por línea, como
// «Título — URL» o «Sitio: Título — URL». De cada línea se saca el nombre del sitio y su enlace.
import { LARGO_MAXIMO_NOMBRE_DE_SITIO, NOMBRES_DE_SITIOS } from '@/config/fuentes'

export interface FuenteDeFicha {
  nombre: string
  // null si la línea no trae una URL http(s) válida
  url: string | null
}

const COINCIDE_URL = /https?:\/\/\S+/i
const SEPARADOR_FINAL = /\s*(?:—|–|\s-)\s*$/

function urlValida(texto: string): URL | null {
  try {
    const url = new URL(texto)
    return url.protocol === 'http:' || url.protocol === 'https:' ? url : null
  } catch {
    return null
  }
}

function nombreAmigableDelDominio(host: string): string | null {
  for (const [dominio, nombre] of Object.entries(NOMBRES_DE_SITIOS)) {
    if (host === dominio || host.endsWith(`.${dominio}`)) return nombre
  }
  return null
}

function nombreDeLinea(texto: string, url: URL | null): string | null {
  const host = url?.hostname.toLowerCase().replace(/^www\./, '') ?? null
  const amigable = host === null ? null : nombreAmigableDelDominio(host)
  if (amigable) return amigable
  const antesDeLosDosPuntos = texto.split(':')[0].trim()
  if (
    texto.includes(':') &&
    antesDeLosDosPuntos !== '' &&
    antesDeLosDosPuntos.length <= LARGO_MAXIMO_NOMBRE_DE_SITIO
  ) {
    return antesDeLosDosPuntos
  }
  if (host !== null) return host
  return texto.trim() || null
}

export function fuentesDeFicha(fuente: string | null): FuenteDeFicha[] {
  const vistas = new Set<string>()
  const fuentes: FuenteDeFicha[] = []
  for (const linea of (fuente ?? '').split(/\r?\n/)) {
    const limpia = linea.trim()
    if (limpia === '') continue
    const textoUrl = COINCIDE_URL.exec(limpia)?.[0] ?? null
    const url = textoUrl === null ? null : urlValida(textoUrl)
    const texto = (textoUrl === null ? limpia : limpia.replace(textoUrl, '')).replace(
      SEPARADOR_FINAL,
      '',
    )
    const nombre = nombreDeLinea(texto, url)
    if (nombre === null) continue
    const clave = nombre.toLocaleLowerCase()
    if (vistas.has(clave)) continue
    vistas.add(clave)
    fuentes.push({ nombre, url: url === null ? null : textoUrl })
  }
  return fuentes
}
