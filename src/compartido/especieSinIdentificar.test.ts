import { describe, expect, it } from 'vitest'
import { esSinIdentificar } from './especieSinIdentificar'

describe('esSinIdentificar', () => {
  it('se reconoce por el nombre común o por el científico, sin importar mayúsculas ni tildes', () => {
    const base = { clave: 'x', cantidad: 1, codigoRepresentativo: 'A' }
    expect(
      esSinIdentificar({ ...base, nombreComun: 'No identificado', nombreCientifico: null }),
    ).toBe(true)
    expect(
      esSinIdentificar({ ...base, nombreComun: '  NO   Identificádo ', nombreCientifico: null }),
    ).toBe(true)
    expect(
      esSinIdentificar({ ...base, nombreComun: null, nombreCientifico: 'por verificar' }),
    ).toBe(true)
    expect(
      esSinIdentificar({ ...base, nombreComun: 'Molle', nombreCientifico: 'Schinus molle' }),
    ).toBe(false)
    expect(esSinIdentificar({ ...base, nombreComun: 'Identificado', nombreCientifico: null })).toBe(
      false,
    )
  })

  it('un nombre que solo contiene «verificar» no cuenta', () => {
    const base = { clave: 'x', cantidad: 1, codigoRepresentativo: 'A' }
    expect(
      esSinIdentificar({
        ...base,
        nombreComun: 'Verificar',
        nombreCientifico: 'Especie por verificar luego',
      }),
    ).toBe(false)
  })
})
