import { describe, expect, it } from 'vitest'
import type { SectorFeature } from '@/api/cliente'
import { CLAVE_SILUETA_MAPA, MAPA_ANCHO_VIEWBOX } from '@/config/constantes'
import { sectoresMock } from '@/mocks'
import { proyectarSectores } from './proyectar'
import { guardarSilueta, leerSiluetaGuardada, siluetaDeSectores } from './siluetaSectores'

const SECTORES = sectoresMock.features as SectorFeature[]

// Un almacén en memoria con la forma del que da el navegador
function almacenEnMemoria(inicial: Record<string, string> = {}): Storage {
  const datos = new Map(Object.entries(inicial))
  return {
    getItem: (clave: string) => datos.get(clave) ?? null,
    setItem: (clave: string, valor: string) => void datos.set(clave, valor),
    removeItem: (clave: string) => void datos.delete(clave),
    clear: () => datos.clear(),
    key: () => null,
    get length() {
      return datos.size
    },
  }
}

const almacenQueFalla = {
  getItem: () => {
    throw new Error('bloqueado')
  },
  setItem: () => {
    throw new Error('bloqueado')
  },
} as unknown as Storage

describe('siluetaDeSectores', () => {
  it('es el contorno de cada sector tal como lo dibuja el mapa ilustrado', () => {
    const silueta = siluetaDeSectores(SECTORES)
    const proyeccion = proyectarSectores(SECTORES)
    expect(silueta).toEqual({
      ancho: MAPA_ANCHO_VIEWBOX,
      alto: proyeccion.alto,
      trazados: proyeccion.sectores.map((sector) => sector.trazado),
    })
    expect(silueta?.trazados).toHaveLength(SECTORES.length)
  })

  it('sin sectores no hay silueta', () => {
    expect(siluetaDeSectores([])).toBeNull()
  })
})

describe('silueta recordada en el navegador', () => {
  it('lo que se guarda se vuelve a leer igual', () => {
    const almacen = almacenEnMemoria()
    const silueta = siluetaDeSectores(SECTORES)
    if (!silueta) throw new Error('los mocks traen sectores')
    guardarSilueta(silueta, almacen)
    expect(leerSiluetaGuardada(almacen)).toEqual(silueta)
  })

  it('sin nada guardado, o sin almacén, no hay silueta', () => {
    expect(leerSiluetaGuardada(almacenEnMemoria())).toBeNull()
    expect(leerSiluetaGuardada(null)).toBeNull()
  })

  it.each([
    ['texto que no es JSON', 'no-es-json'],
    ['otra forma', JSON.stringify({ trazados: 'M0,0Z' })],
    ['medidas que no son números positivos', JSON.stringify({ ancho: 0, alto: -1, trazados: [] })],
    ['sin trazados', JSON.stringify({ ancho: 10, alto: 10, trazados: [] })],
    [
      'un trazado que no es un contorno',
      JSON.stringify({ ancho: 10, alto: 10, trazados: ['<script>'] }),
    ],
  ])('descarta lo guardado si es %s', (_caso, guardado) => {
    expect(leerSiluetaGuardada(almacenEnMemoria({ [CLAVE_SILUETA_MAPA]: guardado }))).toBeNull()
  })

  it('si el navegador bloquea el almacén, ni guardar ni leer rompen la página', () => {
    const silueta = { ancho: 10, alto: 10, trazados: ['M0,0L1,1Z'] }
    expect(() => guardarSilueta(silueta, almacenQueFalla)).not.toThrow()
    expect(leerSiluetaGuardada(almacenQueFalla)).toBeNull()
  })
})
