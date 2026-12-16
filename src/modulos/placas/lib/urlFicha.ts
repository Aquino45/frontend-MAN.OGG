// Dirección que va dentro del QR: <sitio>/arbol/<código>.
import { RUTAS } from '@/config/constantes'

export function urlDeFicha(urlSitio: string, codigo: string): string {
  return `${urlSitio}${RUTAS.ficha.replace(':codigo', encodeURIComponent(codigo))}`
}
