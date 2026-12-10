import { describe, expect, it } from 'vitest'
import { GRUPOS_DEL_EQUIPO, INSTITUCIONES, NIVELES_INSTITUCIONALES } from './colaboradores'
import { TEXTOS_COLABORADORES } from './constantes'

describe('datos de los colaboradores', () => {
  it('cada institución pertenece a un nivel que existe', () => {
    const niveles = new Set(NIVELES_INSTITUCIONALES.map((nivel) => nivel.id))
    for (const institucion of INSTITUCIONES) expect(niveles.has(institucion.nivel)).toBe(true)
  })

  it('los niveles y las instituciones no repiten identificador ni nombre', () => {
    const ids = NIVELES_INSTITUCIONALES.map((nivel) => nivel.id)
    expect(new Set(ids).size).toBe(ids.length)
    const nombres = INSTITUCIONES.map((institucion) => institucion.nombre)
    expect(new Set(nombres).size).toBe(nombres.length)
  })

  it('el orden de los niveles es el definitivo, de mayor a menor jerarquía, y ya no es provisional', () => {
    expect(NIVELES_INSTITUCIONALES.map((nivel) => [nivel.id, nivel.titulo])).toEqual([
      ['universidad', 'Universidad'],
      ['operaciones', 'Operaciones'],
      ['sostenibilidad', 'Sostenibilidad'],
      ['facultad', 'Facultad'],
      ['escuela', 'Escuela'],
    ])
    for (const nivel of NIVELES_INSTITUCIONALES) expect(nivel.provisional).toBe(false)
  })

  it('cada nivel tiene su institución: UPeU, Operaciones, Sostenibilidad, Facultad y Escuela', () => {
    expect(
      NIVELES_INSTITUCIONALES.map((nivel) =>
        INSTITUCIONES.filter((institucion) => institucion.nivel === nivel.id).map(
          (institucion) => institucion.nombre,
        ),
      ),
    ).toEqual([
      ['UPeU Universidad Peruana Unión'],
      ['Operaciones'],
      ['UPeU Sostenibilidad Ambiental'],
      ['UPeU Facultad de Ingeniería y Arquitectura'],
      ['Ingeniería Ambiental UPeU'],
    ])
  })

  it('«Operaciones» no tiene logo todavía: es provisional y no inventa archivos; las demás no lo son', () => {
    const operaciones = INSTITUCIONES.find((institucion) => institucion.nivel === 'operaciones')
    expect(operaciones?.provisional).toBe(true)
    expect(operaciones?.enlace).toBeNull()
    for (const institucion of INSTITUCIONES.filter((otra) => otra !== operaciones)) {
      expect(institucion.provisional ?? false).toBe(false)
    }
  })

  it('por ahora los logos no llevan enlace; si lo tienen, es http(s)', () => {
    for (const institucion of INSTITUCIONES) {
      expect(institucion.enlace === null || /^https?:\/\//.test(institucion.enlace)).toBe(true)
    }
    expect(INSTITUCIONES.every((institucion) => institucion.enlace === null)).toBe(true)
  })

  it('el engranaje se llama «Ingeniería Ambiental UPeU» y lleva contorno en oscuro', () => {
    const engranaje = INSTITUCIONES.find(
      (institucion) => institucion.logo === 'ingenieria-ambiental',
    )
    expect(engranaje?.nombre).toBe('Ingeniería Ambiental UPeU')
    expect(engranaje?.contornoEnOscuro).toBe(true)
  })

  it('el equipo va en orden: asesora, desarrollo de la página y apoyo de campo (lista)', () => {
    expect(GRUPOS_DEL_EQUIPO.map((grupo) => grupo.id)).toEqual(['asesoria', 'desarrollo', 'apoyo'])
    expect(GRUPOS_DEL_EQUIPO.map((grupo) => grupo.formato)).toEqual([
      'tarjetas',
      'tarjetas',
      'lista',
    ])
    expect(GRUPOS_DEL_EQUIPO.map((grupo) => grupo.personas.length)).toEqual([1, 2, 3])
  })

  it('las personas siguen sin nombre (marcadores) y no hay correos ni teléfonos', () => {
    const personas = GRUPOS_DEL_EQUIPO.flatMap((grupo) => grupo.personas)
    for (const persona of personas) expect(persona.nombre).toBeNull()
    expect(JSON.stringify(GRUPOS_DEL_EQUIPO)).not.toMatch(/@|tel:|mailto:|\d{6,}/)
  })

  it('los textos fijos traen el pie pedido, sin nombre de universidad', () => {
    expect(TEXTOS_COLABORADORES.pie).toBe(
      'Hecho por alumnos de la promoción 2026 de Ingeniería Ambiental',
    )
    expect(TEXTOS_COLABORADORES.nombrePorDefinir).toBe('Nombre por definir')
  })

  it('la franja de Inicio tiene su título breve y su enlace a la página', () => {
    expect(TEXTOS_COLABORADORES.tituloFranja).toBe('Con el respaldo de')
    expect(TEXTOS_COLABORADORES.verTodos).toBe('Ver todos los colaboradores')
    expect('notaNiveles' in TEXTOS_COLABORADORES).toBe(false)
  })
})
