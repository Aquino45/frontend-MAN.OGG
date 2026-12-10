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

  it('son 4 niveles, de mayor a menor jerarquía: Universidad, Sostenibilidad, Facultad y Escuela', () => {
    expect(NIVELES_INSTITUCIONALES.map((nivel) => [nivel.id, nivel.titulo])).toEqual([
      ['universidad', 'Universidad'],
      ['sostenibilidad', 'Sostenibilidad'],
      ['facultad', 'Facultad'],
      ['escuela', 'Escuela'],
    ])
    expect(NIVELES_INSTITUCIONALES).toHaveLength(4)
    for (const nivel of NIVELES_INSTITUCIONALES) expect(nivel.provisional).toBe(false)
  })

  it('cada nivel tiene su institución: UPeU, Sostenibilidad, Facultad y Escuela', () => {
    expect(
      NIVELES_INSTITUCIONALES.map((nivel) =>
        INSTITUCIONES.filter((institucion) => institucion.nivel === nivel.id).map(
          (institucion) => institucion.nombre,
        ),
      ),
    ).toEqual([
      ['UPeU Universidad Peruana Unión'],
      ['UPeU Sostenibilidad Ambiental'],
      ['UPeU Facultad de Ingeniería y Arquitectura'],
      ['Ingeniería Ambiental UPeU'],
    ])
  })

  it('«Operaciones» ya no está: ni nivel ni institución, y las instituciones no llevan campo `provisional`', () => {
    expect(JSON.stringify(NIVELES_INSTITUCIONALES)).not.toMatch(/operaciones/i)
    expect(JSON.stringify(INSTITUCIONES)).not.toMatch(/operaciones|provisional/i)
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
