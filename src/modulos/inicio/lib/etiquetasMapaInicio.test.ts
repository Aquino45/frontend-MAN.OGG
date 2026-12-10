import { describe, expect, it } from 'vitest'
import { conteoDeSector } from '@/compartido/conteos'
import { MAPA_INICIO_INTERLINEA_EM } from '@/config/constantes'
import { conteosMock, sectoresMock } from '@/mocks'
import { lineasDeConteoSector, proyectarSectores } from '@/modulos/mapa'
import tokensCss from '@/styles/tokens.css?raw'

// Las etiquetas de cada sector no deben encimarse (también en los sectores pequeños), con el tamaño de letra
// de escritorio y el del celular (a 360 px). Se miden como cajas centradas en el punto de la etiqueta.
const FACTOR_ANCHO_LETRA = 0.62

const tokenPx = (nombre: string): number =>
  Number(new RegExp(`--${nombre}:\\s*(\\d+(?:\\.\\d+)?)px`).exec(tokensCss)?.[1])

interface Caja {
  id: number
  izquierda: number
  derecha: number
  arriba: number
  abajo: number
}

function cajas(nombre: number, conteo: number): Caja[] {
  const proyeccion = proyectarSectores(sectoresMock.features)
  return proyeccion.sectores.map((proyectado, indice) => {
    const { properties } = sectoresMock.features[indice]
    const lineas = lineasDeConteoSector(conteoDeSector(conteosMock.filas, properties.id))
    const ancho =
      Math.max(properties.nombre.length * nombre, ...lineas.map((linea) => linea.length * conteo)) *
      FACTOR_ANCHO_LETRA
    const alto = nombre + lineas.length * MAPA_INICIO_INTERLINEA_EM * conteo
    return {
      id: proyectado.id,
      izquierda: proyectado.etiqueta.x - ancho / 2,
      derecha: proyectado.etiqueta.x + ancho / 2,
      arriba: proyectado.etiqueta.y - alto / 2,
      abajo: proyectado.etiqueta.y + alto / 2,
    }
  })
}

const seEncima = (a: Caja, b: Caja) =>
  a.izquierda < b.derecha && b.izquierda < a.derecha && a.arriba < b.abajo && b.arriba < a.abajo

describe('etiquetas del mapa de Inicio: sin encimarse', () => {
  it.each([
    ['escritorio', 'mapa-inicio-texto-nombre', 'mapa-inicio-texto-conteo'],
    ['celular (360 px)', 'mapa-inicio-texto-nombre-estrecho', 'mapa-inicio-texto-conteo-estrecho'],
  ])('en %s, ninguna etiqueta pisa a otra', (_nombre, tokenNombre, tokenConteo) => {
    const lista = cajas(tokenPx(tokenNombre), tokenPx(tokenConteo))
    expect(lista.length).toBe(sectoresMock.features.length)
    for (let i = 0; i < lista.length; i++) {
      for (let j = i + 1; j < lista.length; j++) {
        expect(seEncima(lista[i], lista[j]), `sectores ${lista[i].id} y ${lista[j].id}`).toBe(false)
      }
    }
  })
})
