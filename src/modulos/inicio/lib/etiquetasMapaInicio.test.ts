import { describe, expect, it } from 'vitest'
import { conteoDeSector } from '@/compartido/conteos'
import { MAPA_INICIO_INTERLINEA_EM, MAPA_INICIO_SUBIDA_POR_LINEA_EM } from '@/config/constantes'
import { conteosMock, sectoresMock } from '@/mocks'
import { lineasDeConteoSector, proyectarSectores } from '@/modulos/mapa'
import mapaCss from '../mapa.estilos.css?raw'
import tokensCss from '@/styles/tokens.css?raw'

// Las etiquetas de cada sector no deben encimarse (tampoco en los sectores pequeños), con el tamaño de letra de
// escritorio y el del celular (a 360 px). Cada línea de texto se mide por separado como una caja: su ancho sale de
// sus letras y su posición vertical, de los mismos `dy` que usa el mapa.
const FACTOR_ANCHO_LETRA = 0.6
const ASCENSO = 0.75
const DESCENSO = 0.2

const tokenPx = (nombre: string): number =>
  Number(new RegExp(`--${nombre}:\\s*(\\d+(?:\\.\\d+)?)px`).exec(tokensCss)?.[1])

interface Caja {
  etiqueta: string
  izquierda: number
  derecha: number
  arriba: number
  abajo: number
}

function cajasDeLineas(nombre: number, conteo: number, muertos: number): Caja[][] {
  const proyeccion = proyectarSectores(sectoresMock.features)
  return proyeccion.sectores.map((proyectado, indice) => {
    const { properties } = sectoresMock.features[indice]
    const lineas = lineasDeConteoSector(conteoDeSector(conteosMock.filas, properties.id))
    const tamanos = [nombre, ...lineas.map((_, posicion) => (posicion === 0 ? conteo : muertos))]
    const textos = [properties.nombre, ...lineas]
    let baseline = proyectado.etiqueta.y - MAPA_INICIO_SUBIDA_POR_LINEA_EM * lineas.length * nombre
    return textos.map((texto, posicion) => {
      if (posicion > 0) baseline += MAPA_INICIO_INTERLINEA_EM * tamanos[posicion]
      const ancho = texto.length * tamanos[posicion] * FACTOR_ANCHO_LETRA
      return {
        etiqueta: `${properties.nombre}: ${texto}`,
        izquierda: proyectado.etiqueta.x - ancho / 2,
        derecha: proyectado.etiqueta.x + ancho / 2,
        arriba: baseline - ASCENSO * tamanos[posicion],
        abajo: baseline + DESCENSO * tamanos[posicion],
      }
    })
  })
}

const seEncima = (a: Caja, b: Caja) =>
  a.izquierda < b.derecha && b.izquierda < a.derecha && a.arriba < b.abajo && b.arriba < a.abajo

describe('etiquetas del mapa de Inicio: sin encimarse', () => {
  it('la línea «(N muertos)» es más pequeña que «N árboles», en escritorio y en el celular', () => {
    expect(tokenPx('mapa-inicio-texto-muertos')).toBeLessThan(tokenPx('mapa-inicio-texto-conteo'))
    expect(tokenPx('mapa-inicio-texto-muertos-estrecho')).toBeLessThan(
      tokenPx('mapa-inicio-texto-conteo-estrecho'),
    )
    expect(mapaCss).toMatch(/\.inicio-sector__muertos\s*\{[^}]*var\(--mapa-inicio-texto-muertos\)/)
  })

  it.each([
    [
      'escritorio',
      'mapa-inicio-texto-nombre',
      'mapa-inicio-texto-conteo',
      'mapa-inicio-texto-muertos',
    ],
    [
      'celular (360 px)',
      'mapa-inicio-texto-nombre-estrecho',
      'mapa-inicio-texto-conteo-estrecho',
      'mapa-inicio-texto-muertos-estrecho',
    ],
  ])('en %s, ninguna línea de un sector pisa a las de otro', (_nombre, nombre, conteo, muertos) => {
    const porSector = cajasDeLineas(tokenPx(nombre), tokenPx(conteo), tokenPx(muertos))
    expect(porSector.length).toBe(sectoresMock.features.length)
    for (let i = 0; i < porSector.length; i++) {
      for (let j = i + 1; j < porSector.length; j++) {
        for (const a of porSector[i]) {
          for (const b of porSector[j]) {
            expect(seEncima(a, b), `${a.etiqueta} y ${b.etiqueta}`).toBe(false)
          }
        }
      }
    }
  })
})
