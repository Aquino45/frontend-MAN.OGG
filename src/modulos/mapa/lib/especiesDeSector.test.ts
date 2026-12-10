import { describe, expect, it } from 'vitest'
import { filaDeConteo } from '@/compartido/conteosDePrueba'
import { arbolDePrueba } from './arbolesDePrueba'
import { especiesDelSector, nombreDeEspecie } from './especiesDeSector'

const MOLLE = ['Molle', 'Schinus molle'] as const
const HUARANGO = ['Huarango', 'Prosopis pallida'] as const
const SIN_IDENTIFICAR = ['No identificado', 'Por verificar'] as const

describe('especiesDelSector (conteos del endpoint)', () => {
  it('una especie por fila: «ejemplares» son los vivos, publicados más sin ubicar, y los muertos aparte', () => {
    const filas = [filaDeConteo(1, ...MOLLE, { vivosPublicados: 1, sinUbicar: 2, muertos: 3 })]
    const [molle] = especiesDelSector([arbolDePrueba('A', ...MOLLE)], filas)
    expect(molle.clave).toBe('schinus molle')
    expect(molle.cantidad).toBe(3)
    expect(molle.muertos).toBe(3)
  })

  it('los números salen solo de /conteos, no de cuántos árboles trae la lista', () => {
    const arboles = [arbolDePrueba('A', ...MOLLE), arbolDePrueba('B', ...MOLLE)]
    const filas = [filaDeConteo(1, ...MOLLE, { vivosPublicados: 10 })]
    expect(especiesDelSector(arboles, filas)[0].cantidad).toBe(10)
  })

  it('una especie que solo está en la lista de árboles (no en /conteos) no sale', () => {
    expect(especiesDelSector([arbolDePrueba('A', ...MOLLE)], [])).toEqual([])
  })

  it('ordena por vivos y, si empatan, por nombre', () => {
    const filas = [
      filaDeConteo(1, 'Zeta', 'Zeta zeta', { vivosPublicados: 2 }),
      filaDeConteo(1, 'Alfa', 'Alfa alfa', { vivosPublicados: 2 }),
      filaDeConteo(1, 'Mayor', 'Mayor mayor', { vivosPublicados: 3 }),
    ]
    expect(especiesDelSector([], filas).map((especie) => especie.nombreComun)).toEqual([
      'Mayor',
      'Alfa',
      'Zeta',
    ])
  })

  it('ordenar por vivos: los muertos no cuentan para el orden', () => {
    const filas = [
      filaDeConteo(1, ...MOLLE, { vivosPublicados: 1, muertos: 50 }),
      filaDeConteo(1, ...HUARANGO, { vivosPublicados: 2 }),
    ]
    expect(especiesDelSector([], filas).map((especie) => especie.nombreComun)).toEqual([
      'Huarango',
      'Molle',
    ])
  })

  it('«No identificado» va al final aunque tenga más vivos y más muertos', () => {
    const filas = [
      filaDeConteo(1, ...SIN_IDENTIFICAR, { vivosPublicados: 10, muertos: 99 }),
      filaDeConteo(1, ...MOLLE, { vivosPublicados: 3 }),
      filaDeConteo(1, ...HUARANGO, { vivosPublicados: 5 }),
    ]
    const especies = especiesDelSector([], filas)
    expect(especies.map((especie) => especie.nombreComun)).toEqual([
      'Huarango',
      'Molle',
      'No identificado',
    ])
    expect(especies[2].cantidad).toBe(10)
    expect(especies[2].muertos).toBe(99)
  })

  it('una especie con solo muertos sale (con 0 ejemplares); una sin vivos ni muertos no', () => {
    const filas = [
      filaDeConteo(1, ...SIN_IDENTIFICAR, { muertos: 4 }),
      filaDeConteo(1, ...MOLLE, { enRevision: 2 }),
    ]
    const especies = especiesDelSector([], filas)
    expect(especies.map((especie) => especie.nombreComun)).toEqual(['No identificado'])
    expect(especies[0].cantidad).toBe(0)
  })

  it('agrupa filas repetidas de la misma especie (sin importar mayúsculas ni espacios)', () => {
    const filas = [
      filaDeConteo(1, 'Molle', 'Schinus molle', { vivosPublicados: 1 }),
      filaDeConteo(1, 'Molle', '  schinus MOLLE ', { sinUbicar: 2, muertos: 1 }),
    ]
    const especies = especiesDelSector([], filas)
    expect(especies).toHaveLength(1)
    expect(especies[0].cantidad).toBe(3)
    expect(especies[0].muertos).toBe(1)
  })

  it('trae también el conteo completo, con los sin ubicar y los en revisión', () => {
    const filas = [
      filaDeConteo(1, ...MOLLE, { vivosPublicados: 1, sinUbicar: 2, muertos: 3, enRevision: 4 }),
    ]
    expect(especiesDelSector([], filas)[0].conteo).toEqual({
      vivos: 3,
      vivosPublicados: 1,
      sinUbicar: 2,
      muertos: 3,
      enRevision: 4,
    })
  })
})

describe('especiesDelSector: árbol representativo', () => {
  const filas = [
    filaDeConteo(1, ...MOLLE, { vivosPublicados: 2 }),
    filaDeConteo(1, ...HUARANGO, { vivosPublicados: 1 }),
  ]

  it('cada especie trae el código del árbol que abre su cartilla', () => {
    const arboles = [
      arbolDePrueba('Z-9', ...MOLLE),
      arbolDePrueba('Z-1', ...MOLLE),
      arbolDePrueba('Y-1', ...HUARANGO),
    ]
    const porClave = Object.fromEntries(
      especiesDelSector(arboles, filas).map((especie) => [
        especie.clave,
        especie.codigoRepresentativo,
      ]),
    )
    expect(porClave).toEqual({ 'schinus molle': 'Z-1', 'prosopis pallida': 'Y-1' })
  })

  it('una especie sin ningún árbol publicado no tiene código: no se puede abrir', () => {
    const [molle, huarango] = especiesDelSector([arbolDePrueba('Y-1', ...HUARANGO)], filas)
    expect(huarango.nombreComun).toBe('Molle')
    expect(huarango.codigoRepresentativo).toBeNull()
    expect(molle.codigoRepresentativo).toBe('Y-1')
  })
})

describe('nombreDeEspecie', () => {
  it('prefiere el nombre común y, sin él, el científico', () => {
    expect(nombreDeEspecie({ nombreComun: 'Molle', nombreCientifico: 'Schinus molle' })).toBe(
      'Molle',
    )
    expect(nombreDeEspecie({ nombreComun: null, nombreCientifico: 'Schinus molle' })).toBe(
      'Schinus molle',
    )
  })
})
