// Los árboles del sector abierto en el mapa ilustrado: un punto por árbol con ubicación, en su
// posición real dentro del SVG. No pide datos. Es el mismo punto que usan Calles y Satélite.
import type { ArbolFeature } from '@/api/cliente'
import { useCascadaDeSector } from '../hooks/useCascadaDeSector'
import type { Punto2D } from '../lib/proyectar'
import { puntosDeArboles } from '../lib/puntosDeArboles'
import { PuntoArbol } from './PuntoArbol'

interface PropsPuntosArboles {
  // Sector al que pertenecen los puntos: la cascada es la primera vez que se entra en él
  sectorId: number
  arboles: readonly ArbolFeature[]
  proyectarPosicion: (posicion: readonly [number, number]) => Punto2D
  // Radio de cada punto en unidades del mapa completo; el zoom lo achica por CSS (--escala-zoom)
  radio: number
  codigoResaltado: string | null
  // Especie seleccionada en la lista: sus árboles se dibujan como estrella
  claveEspecie: string | null
  onResaltar: (codigo: string | null) => void
  onAbrir: (codigo: string) => void
}

export function PuntosArboles({
  sectorId,
  arboles,
  proyectarPosicion,
  radio,
  codigoResaltado,
  claveEspecie,
  onResaltar,
  onAbrir,
}: PropsPuntosArboles) {
  const conCascada = useCascadaDeSector(sectorId)
  return (
    <g className="puntos-arboles">
      {puntosDeArboles(arboles, claveEspecie).map(
        ({ arbol, posicion, paso, deEspecieResaltada }) => (
          <PuntoArbol
            key={arbol.codigo}
            arbol={arbol}
            centro={proyectarPosicion(posicion)}
            radio={radio}
            paso={paso}
            conCascada={conCascada}
            resaltado={arbol.codigo === codigoResaltado}
            deEspecieResaltada={deEspecieResaltada}
            onResaltar={onResaltar}
            onAbrir={onAbrir}
          />
        ),
      )}
    </g>
  )
}
