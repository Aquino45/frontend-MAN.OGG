import { describe, expect, it } from 'vitest'
import { claveDeEspecie, contarEspecies } from '@/compartido/especiesPorZona'
import { filaDeConteo } from '@/compartido/conteosDePrueba'
import { arbolDePrueba, sectorDePrueba } from './fabricasDePrueba'
import { calcularCifrasCenso } from './cifrasCenso'

const SECTORES = [sectorDePrueba(1), sectorDePrueba(2), sectorDePrueba(3)]

const ARBOLES = [
  arbolDePrueba('S01-A001', {
    nombre_comun: 'Molle',
    nombre_cientifico: 'Schinus molle',
    altura_total_m: 12,
    co2_almacenado_kg: 800,
    co2_simulado: true,
  }),
  arbolDePrueba('S01-A002', {
    nombre_comun: 'Palma real',
    nombre_cientifico: 'Roystonea regia',
    altura_total_m: 5.5,
    co2_almacenado_kg: 200,
    co2_simulado: false,
  }),
  arbolDePrueba('S01-A003', { nombre_cientifico: 'Roystonea regia' }),
  arbolDePrueba('S02-A001', {
    nombre_comun: 'Molle',
    nombre_cientifico: 'Schinus molle',
    altura_total_m: 9,
    co2_almacenado_kg: 30_000,
    co2_simulado: true,
  }),
  arbolDePrueba('S02-A002', { nombre_comun: 'Huarango' }),
  arbolDePrueba('S02-A003'),
]

// Los conteos del endpoint: Molle (S1: 1 vivo, 1 sin ubicar y 2 muertos; S2: 1 vivo y 1 en revisión), Palma real (S1: 2),
// Huarango (S2: 1 vivo y 3 muertos) y «No identificado» (S2: 1 vivo y 5 muertos, sin ningún árbol en la lista)
const FILAS = [
  filaDeConteo(1, 'Molle', 'Schinus molle', { vivosPublicados: 1, sinUbicar: 1, muertos: 2 }),
  filaDeConteo(1, 'Palma real', 'Roystonea regia', { vivosPublicados: 2 }),
  filaDeConteo(2, 'Molle', 'Schinus molle', { vivosPublicados: 1, enRevision: 1 }),
  filaDeConteo(2, 'Huarango', null, { vivosPublicados: 1, muertos: 3 }),
  filaDeConteo(2, 'No identificado', 'Por verificar', { vivosPublicados: 1, muertos: 5 }),
]

describe('calcularCifrasCenso', () => {
  const cifras = calcularCifrasCenso(SECTORES, ARBOLES, FILAS)

  it('el total de árboles es vivos + muertos de /conteos (7 + 10); el conteo trae todo', () => {
    expect(cifras.totalArboles).toBe(17)
    expect(cifras.conteo).toEqual({
      vivos: 7,
      vivosPublicados: 6,
      sinUbicar: 1,
      muertos: 10,
      enRevision: 1,
    })
  })

  it('el resumen cuenta sectores y especies como Inicio (por los árboles de la lista)', () => {
    expect(cifras.sectores).toBe(3)
    expect(cifras.especies).toBe(contarEspecies(ARBOLES))
    expect(cifras.especies).toBe(3)
    expect(cifras.sinEspecie).toBe(1)
  })

  it('árboles (vivos + muertos) y especies por sector, incluso los sectores sin árboles', () => {
    expect(
      cifras.porSector.map(({ clave, arboles, muertos, especies }) => [
        clave,
        arboles,
        muertos,
        especies,
      ]),
    ).toEqual([
      ['1', 6, 2, 2],
      ['2', 11, 8, 2],
      ['3', 0, 0, 0],
    ])
    expect(cifras.porSector[0].etiqueta).toBe('Sector 1')
  })

  it('la suma de los sectores y la de las especies coinciden con el total del resumen', () => {
    const suma = (valores: number[]) => valores.reduce((a, b) => a + b, 0)
    expect(suma(cifras.porSector.map((fila) => fila.arboles))).toBe(cifras.totalArboles)
    expect(suma(cifras.porEspecie.map((fila) => fila.total))).toBe(cifras.totalArboles)
    expect(suma(cifras.porSector.map((fila) => fila.muertos))).toBe(cifras.conteo.muertos)
  })

  it('una fila por especie de /conteos con su total (vivos + muertos), la más numerosa primero y «No identificado» al final', () => {
    expect(cifras.porEspecie.map((fila) => [fila.clave, fila.total, fila.conteo.muertos])).toEqual([
      [claveDeEspecie({ nombre_cientifico: 'Schinus molle', nombre_comun: null }), 5, 2],
      [claveDeEspecie({ nombre_cientifico: null, nombre_comun: 'Huarango' }), 4, 3],
      [claveDeEspecie({ nombre_cientifico: 'Roystonea regia', nombre_comun: null }), 2, 0],
      [claveDeEspecie({ nombre_cientifico: 'Por verificar', nombre_comun: null }), 6, 5],
    ])
  })

  it('los ejemplares de cada especie siguen siendo sus vivos', () => {
    const molle = cifras.porEspecie.find((fila) => fila.nombreCientifico === 'Schinus molle')
    expect(molle?.ejemplares).toBe(3)
  })

  it('cada fila trae su conteo: sin ubicar, muertos y en revisión, sumados entre sectores', () => {
    const molle = cifras.porEspecie.find((fila) => fila.nombreCientifico === 'Schinus molle')
    expect(molle?.conteo).toEqual({
      vivos: 3,
      vivosPublicados: 2,
      sinUbicar: 1,
      muertos: 2,
      enRevision: 1,
    })
    const identificado = cifras.porEspecie.find((fila) => fila.nombreComun === 'No identificado')
    expect(identificado?.conteo.muertos).toBe(5)
  })

  it('una especie sin árboles en la lista queda sin altura ni CO₂ (sin dato), no con ceros', () => {
    const sinLista = cifras.porEspecie.find((fila) => fila.nombreComun === 'No identificado')
    expect(sinLista?.altura.promedio).toBeNull()
    expect(sinLista?.co2.totalKg).toBeNull()
  })

  it('la altura de cada especie es promedio, mínimo y máximo de los árboles medidos', () => {
    const molle = cifras.porEspecie.find((fila) => fila.nombreCientifico === 'Schinus molle')
    expect(molle?.altura).toEqual({ promedio: 10.5, minimo: 9, maximo: 12, medidos: 2 })
    const palma = cifras.porEspecie.find((fila) => fila.nombreCientifico === 'Roystonea regia')
    expect(palma?.altura).toEqual({ promedio: 5.5, minimo: 5.5, maximo: 5.5, medidos: 1 })
    const huarango = cifras.porEspecie.find((fila) => fila.nombreComun === 'Huarango')
    expect(huarango?.altura.promedio).toBeNull()
  })

  it('los promedios de altura y CO₂ no cambian con los conteos: siguen saliendo de la lista de árboles', () => {
    const sinMuertos = calcularCifrasCenso(
      SECTORES,
      ARBOLES,
      FILAS.map((fila) => ({ ...fila, muertos: 0, sin_ubicar: 0, en_revision: 0 })),
    )
    // Sin muertos las filas se ordenan distinto: se comparan por especie, no por posición
    const porClave = (filas: typeof cifras.porEspecie, campo: 'altura' | 'co2') =>
      Object.fromEntries(filas.map((fila) => [fila.clave, fila[campo]]))
    expect(porClave(sinMuertos.porEspecie, 'altura')).toEqual(porClave(cifras.porEspecie, 'altura'))
    expect(porClave(sinMuertos.porEspecie, 'co2')).toEqual(porClave(cifras.porEspecie, 'co2'))
  })

  it('el CO₂ de cada especie es la suma de la API; los árboles sin dato van aparte', () => {
    const molle = cifras.porEspecie.find((fila) => fila.nombreCientifico === 'Schinus molle')
    expect(molle?.co2).toMatchObject({ totalKg: 30_800, conDato: 2, sinDato: 0 })
    const palma = cifras.porEspecie.find((fila) => fila.nombreCientifico === 'Roystonea regia')
    expect(palma?.co2).toMatchObject({ totalKg: 200, conDato: 1, sinDato: 1 })
    const huarango = cifras.porEspecie.find((fila) => fila.nombreComun === 'Huarango')
    expect(huarango?.co2.totalKg).toBeNull()
  })

  it('la marca de simulado de la API se ignora: no hay campos de simulado en las cifras', () => {
    expect(cifras).not.toHaveProperty('hayCo2Simulado')
    expect(cifras.porEspecie[0].co2).not.toHaveProperty('simulados')
  })

  it('suma los árboles sin dato de CO₂ de todas las especies', () => {
    expect(cifras.sinDatoCo2).toBe(2)
  })

  it('el nombre de la fila une el común y el científico si vienen los dos', () => {
    const molle = cifras.porEspecie.find((fila) => fila.nombreCientifico === 'Schinus molle')
    expect(molle?.etiqueta).toBe('Molle (Schinus molle)')
    const huarango = cifras.porEspecie.find((fila) => fila.nombreComun === 'Huarango')
    expect(huarango?.etiqueta).toBe('Huarango')
  })

  it('sin datos todo da cero y sin filas', () => {
    expect(calcularCifrasCenso([], [], [])).toMatchObject({
      totalArboles: 0,
      especies: 0,
      sectores: 0,
      sinEspecie: 0,
      porSector: [],
      porEspecie: [],
      sinDatoCo2: 0,
    })
  })

  it('sin filas de /conteos no hay filas por especie, aunque haya árboles en la lista', () => {
    const sinFilas = calcularCifrasCenso(SECTORES, ARBOLES, [])
    expect(sinFilas.porEspecie).toEqual([])
    expect(sinFilas.totalArboles).toBe(0)
  })
})
