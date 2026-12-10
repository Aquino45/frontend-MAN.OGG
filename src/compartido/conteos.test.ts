import { describe, expect, it } from 'vitest'
import {
  CONTEO_VACIO,
  conteoDeEspecie,
  conteoDeSector,
  conteoDelCampus,
  especiesConConteo,
  sumarConteos,
  totalDeArboles,
} from './conteos'
import { filaDeConteo, filasDePrueba } from './conteosDePrueba'

describe('sumarConteos', () => {
  it('sin filas todo es cero', () => {
    expect(sumarConteos([])).toEqual(CONTEO_VACIO)
    expect(CONTEO_VACIO).toEqual({
      vivos: 0,
      vivosPublicados: 0,
      sinUbicar: 0,
      muertos: 0,
      enRevision: 0,
    })
  })

  it('suma cada columna de las filas, sin recontar nada', () => {
    expect(sumarConteos(filasDePrueba())).toEqual({
      vivos: 8,
      vivosPublicados: 4,
      sinUbicar: 4,
      muertos: 13,
      enRevision: 1,
    })
  })

  it('usa el campo `vivos` de la fila tal como llega', () => {
    const fila = { ...filaDeConteo(1, 'Molle', 'Schinus molle', { vivosPublicados: 1 }), vivos: 7 }
    expect(sumarConteos([fila]).vivos).toBe(7)
  })
})

describe('conteo por sector y por campus', () => {
  it('el sector suma solo sus filas', () => {
    expect(conteoDeSector(filasDePrueba(), 3)).toEqual({
      vivos: 2,
      vivosPublicados: 0,
      sinUbicar: 2,
      muertos: 1,
      enRevision: 0,
    })
    expect(conteoDeSector(filasDePrueba(), 9)).toEqual(CONTEO_VACIO)
  })

  it('el campus suma todas las filas', () => {
    expect(conteoDelCampus(filasDePrueba()).vivos).toBe(8)
  })
})

describe('especiesConConteo', () => {
  it('agrupa por especie (la misma clave de siempre) y suma sus sectores', () => {
    const molle = especiesConConteo(filasDePrueba()).find((e) => e.clave === 'schinus molle')
    expect(molle?.nombreComun).toBe('Molle')
    expect(molle?.conteo).toEqual({
      vivos: 5,
      vivosPublicados: 1,
      sinUbicar: 4,
      muertos: 4,
      enRevision: 1,
    })
  })

  it('con un sector, solo cuenta sus filas', () => {
    const especies = especiesConConteo(filasDePrueba(), 3)
    expect(especies.map((e) => e.clave)).toEqual(['schinus molle'])
    expect(especies[0].conteo.vivos).toBe(2)
  })

  it('una fila sin ningún nombre no forma una especie', () => {
    const filas = [filaDeConteo(1, null, null, { vivosPublicados: 1 })]
    expect(especiesConConteo(filas)).toEqual([])
  })

  it('conteoDeEspecie da el del campus o null si no hay filas de esa especie', () => {
    expect(conteoDeEspecie(filasDePrueba(), 'prosopis pallida')?.vivos).toBe(2)
    expect(conteoDeEspecie(filasDePrueba(), 'no existe')).toBeNull()
  })
})

describe('totalDeArboles', () => {
  it('es vivos + muertos; los sin ubicar ya están dentro de los vivos y los en revisión no cuentan', () => {
    const conteo = sumarConteos([
      filaDeConteo(1, 'Molle', 'Schinus molle', {
        vivosPublicados: 1,
        sinUbicar: 56,
        muertos: 45,
        enRevision: 2,
      }),
    ])
    expect(conteo.vivos).toBe(57)
    expect(totalDeArboles(conteo)).toBe(102)
  })

  it('sin conteo es 0', () => {
    expect(totalDeArboles(CONTEO_VACIO)).toBe(0)
  })
})
