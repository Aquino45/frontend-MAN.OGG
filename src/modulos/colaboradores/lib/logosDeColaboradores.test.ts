import { describe, expect, it } from 'vitest'
import { INSTITUCIONES } from '@/config/colaboradores'
import { logosDe } from './logosDeColaboradores'

describe('logosDe', () => {
  it('cada logo de los datos tiene su versión clara y su versión oscura (salvo los provisionales, sin logo)', () => {
    for (const institucion of INSTITUCIONES.filter((otra) => !otra.provisional)) {
      const logos = logosDe(institucion.logo)
      expect(logos, institucion.logo).not.toBeNull()
      expect(logos?.claro).toMatch(/-claro.*\.webp/)
      expect(logos?.oscuro).toMatch(/-oscuro.*\.webp/)
    }
  })

  it('una institución provisional sin logo (Operaciones) no inventa archivos: da null', () => {
    for (const institucion of INSTITUCIONES.filter((otra) => otra.provisional)) {
      expect(logosDe(institucion.logo), institucion.logo).toBeNull()
    }
  })

  it('un logo que no existe da null, sin romper', () => {
    expect(logosDe('no-existe')).toBeNull()
  })
})
