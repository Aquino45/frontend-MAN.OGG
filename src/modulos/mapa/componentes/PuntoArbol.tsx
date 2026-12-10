// El punto de un árbol en el mapa, uno solo para las tres vistas: un círculo, o una estrella más
// grande si el árbol es de la especie seleccionada en la lista. Lleva el nombre accesible, el foco, el hover y la apertura con
// clic, Enter o espacio. El mapa ilustrado lo dibuja dentro de su SVG; Calles y Satélite, dentro
// del SVG de cada marcador. No pide datos.
import type { CSSProperties, KeyboardEvent } from 'react'
import type { ArbolResumen } from '@/api/cliente'
import { MAPA_ESCALA_ESTRELLA, TEXTOS_PANEL } from '@/config/constantes'
import type { Punto2D } from '../lib/proyectar'
import { nombreAccesibleArbol } from '../lib/textosArbol'
import { EstrellaArbol } from './EstrellaArbol'

const TECLAS_APERTURA = new Set(['Enter', ' '])

interface PropsPuntoArbol {
  arbol: ArbolResumen
  // Centro del punto, en las unidades del SVG que lo contiene
  centro: Punto2D
  // Radio del punto común, en esas mismas unidades (la estrella sale de él)
  radio: number
  // Lugar en la cascada de entrada (ya con su tope)
  paso: number
  // La cascada es solo la primera vez que se entra al sector
  conCascada: boolean
  resaltado: boolean
  // Es de la especie seleccionada: se dibuja como estrella y su nombre accesible lo dice
  deEspecieResaltada: boolean
  onResaltar: (codigo: string | null) => void
  onAbrir: (codigo: string) => void
}

export function PuntoArbol({
  arbol,
  centro,
  radio,
  paso,
  conCascada,
  resaltado,
  deEspecieResaltada,
  onResaltar,
  onAbrir,
}: PropsPuntoArbol) {
  const { codigo } = arbol
  const clases = [
    'punto-arbol',
    deEspecieResaltada && 'punto-arbol--especie',
    resaltado && 'punto-arbol--resaltado',
  ].filter(Boolean)
  const propsComunes = {
    className: clases.join(' '),
    role: 'button',
    tabIndex: 0,
    'data-codigo': codigo,
    'data-cascada': conCascada,
    style: { '--indice': paso } as CSSProperties,
    'aria-label': nombreAccesibleArbol(arbol, TEXTOS_PANEL.sinNombreComun, deEspecieResaltada),
    onPointerEnter: () => onResaltar(codigo),
    onPointerLeave: () => onResaltar(null),
    onFocus: () => onResaltar(codigo),
    onBlur: () => onResaltar(null),
    onClick: () => onAbrir(codigo),
    onKeyDown: (evento: KeyboardEvent) => {
      if (!TECLAS_APERTURA.has(evento.key)) return
      evento.preventDefault()
      onAbrir(codigo)
    },
  }
  if (deEspecieResaltada) {
    return (
      <EstrellaArbol {...propsComunes} centro={centro} tamano={radio * 2 * MAPA_ESCALA_ESTRELLA} />
    )
  }
  return <circle {...propsComunes} cx={centro.x} cy={centro.y} r={radio} />
}
