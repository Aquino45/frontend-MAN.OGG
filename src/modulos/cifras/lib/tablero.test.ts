import { describe, expect, it } from 'vitest'
import { agruparEspecies, calcularKpis, calcularMapaCalor, especiesPorCantidad } from './tablero'
import { arbolDePrueba, sectorDePrueba } from './fabricasDePrueba'

// El mayor DAP de todos es de un árbol del sector 3 y el del sector 1 es otro
const ARBOLES = [
  arbolDePrueba('S01-A001', {
    nombre_cientifico: 'Schinus',
    nombre_comun: 'Molle',
    dap_cm: 392,
    altura_total_m: 12,
    origen: 'Nativa',
    co2_almacenado_kg: 100,
    co2_captura_anual_kg: 10,
    co2_simulado: true,
  }),
  arbolDePrueba('S01-A002', {
    nombre_cientifico: 'Roystonea regia',
    dap_cm: 75,
    origen: 'Introducida / exótica',
    co2_almacenado_kg: 50,
  }),
  arbolDePrueba('S03-A015', {
    nombre_cientifico: 'Schinus',
    dap_cm: 422,
    altura_total_m: 9,
    origen: 'Nativa',
    co2_almacenado_kg: 1000,
    co2_captura_anual_kg: 40,
    co2_simulado: true,
  }),
  arbolDePrueba('S03-A016', { nombre_cientifico: 'Ficus', origen: null }),
  arbolDePrueba('S03-A017'),
]

describe('calcularKpis', () => {
  const kpis = calcularKpis(ARBOLES)

  it('cuenta los árboles y las especies distintas', () => {
    expect(kpis.arboles).toBe(5)
    expect(kpis.especies).toBe(3)
  })

  it('el CO₂ y la captura se suman y un null no suma', () => {
    expect(kpis.co2).toBe(1150)
    expect(kpis.captura).toBe(50)
    expect(kpis.haySimulado).toBe(true)
  })

  it('el mayor DAP es el de todos los árboles', () => {
    expect(kpis.mayorDap).toMatchObject({ codigo: 'S03-A015', dapCm: 422 })
    expect(kpis.mayorDap?.enlace).toBe('/mapa?sector=3&arbol=S03-A015')
  })

  it('las nativas se cuentan con lo que no tiene origen aparte', () => {
    expect(kpis.nativas).toEqual({ nativas: 2, exoticas: 1, sinDato: 2, total: 5 })
  })

  it('sin árboles no hay mayor DAP ni nativas', () => {
    expect(calcularKpis([])).toMatchObject({
      arboles: 0,
      mayorDap: null,
      nativas: null,
      haySimulado: false,
    })
  })

  it('el mayor DAP empatado se resuelve por código', () => {
    const kpisEmpate = calcularKpis([
      arbolDePrueba('S01-A009', { dap_cm: 50 }),
      arbolDePrueba('S01-A003', { dap_cm: 50 }),
    ])
    expect(kpisEmpate.mayorDap?.codigo).toBe('S01-A003')
  })

  it('sin CO₂ con valor no hay simulado que decir', () => {
    expect(calcularKpis([arbolDePrueba('S01-A001', { co2_simulado: true })]).haySimulado).toBe(
      false,
    )
  })
})

describe('especies', () => {
  it('ordena por cantidad y luego por nombre', () => {
    expect(especiesPorCantidad(ARBOLES).map((f) => [f.etiqueta, f.cantidad])).toEqual([
      ['Schinus', 2],
      ['Ficus', 1],
      ['Roystonea regia', 1],
    ])
    expect(especiesPorCantidad(ARBOLES)[0]).toMatchObject({ cantidad: 2, comun: 'Molle' })
  })

  it('la dona junta el resto en «Otras» y deja aparte los árboles sin especie', () => {
    const filas = agruparEspecies(ARBOLES, 1)
    expect(filas.map((f) => [f.etiqueta, f.cantidad, f.clave])).toEqual([
      ['Schinus', 2, 'Schinus'],
      ['Otras', 2, null],
      ['Sin especie identificada', 1, null],
    ])
    expect(filas[1]).toMatchObject({ cantidad: 2 })
  })

  it('el color de cada especie se conserva al filtrar si se pasa el orden de todos', () => {
    const orden = especiesPorCantidad(ARBOLES)
    const delSector3 = ARBOLES.filter((a) => a.properties.sector === 3)
    const filas = agruparEspecies(delSector3, 3, orden)
    const ficus = filas.find((f) => f.clave === 'Ficus')
    expect(ficus?.serie).toBe(orden.findIndex((f) => f.etiqueta === 'Ficus'))
  })
})

describe('calcularMapaCalor', () => {
  const sectores = [sectorDePrueba(3), sectorDePrueba(1), sectorDePrueba(2)]

  it('da un valor por sector, en orden, con su cantidad de árboles', () => {
    const mapa = calcularMapaCalor(ARBOLES, sectores, 'arboles')
    expect(mapa.map((s) => [s.id, s.valor, s.arboles])).toEqual([
      [1, 2, 2],
      [2, 0, 0],
      [3, 3, 3],
    ])
  })

  it('mide el CO₂ sumado y el DAP medio, y un sector sin dato queda en null', () => {
    const co2 = calcularMapaCalor(ARBOLES, sectores, 'co2')
    expect(co2.map((s) => s.valor)).toEqual([150, null, 1000])
    const dap = calcularMapaCalor(ARBOLES, sectores, 'dap')
    expect(dap[0].valor).toBe((392 + 75) / 2)
    expect(dap[1].valor).toBeNull()
    expect(dap[2].valor).toBe(422)
  })
})
