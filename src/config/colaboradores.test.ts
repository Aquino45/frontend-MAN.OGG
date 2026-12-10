import { describe, expect, it } from 'vitest'
import { GRUPOS_DEL_EQUIPO, INSTITUCIONES, NIVELES_INSTITUCIONALES } from './colaboradores'
import { TEXTOS_COLABORADORES } from './constantes'

const NOMBRES_APOYO = [
  'Brenda Allison Peralta Vasquez',
  'Cristhian Harold Cotrado Ancco',
  'Yasumi Leslie Castañeda Lopez',
  'Aner Efrid Chiclayo Chavez',
  'Efrain Santi Ccoto Delgado',
  'Jandy Jesus Villodas Vergara',
  'Nixon Ernesto Melendez Soria',
  'Hellen Celeste Meza Yauri',
  'Giancarlo Edu Mayhuire Zuñiga',
  'Luz Andrea Varillas Berrocal',
  'Esteban Antonio Varillas Berrocal',
  'Luis Angel Zanabria Arocutipa',
  'Nicson Gerard Quispe Hancco',
  'Dannitza Becket Mamani Aguilar',
  'Ursula Brigit Obispo Orozco',
  'Jeanpier Campos Huamani',
  'Lia Esmeralda Adama Wisa',
  'Adriana Katherine Salsavilca Luyo',
  'Samantha Vilma Casas Gutierrez',
]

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

  it('son 4 niveles, de mayor a menor jerarquía: Universidad, Sostenibilidad, Facultad y Escuela Profesional', () => {
    expect(NIVELES_INSTITUCIONALES.map((nivel) => [nivel.id, nivel.titulo])).toEqual([
      ['universidad', 'Universidad'],
      ['sostenibilidad', 'Sostenibilidad'],
      ['facultad', 'Facultad'],
      ['escuela', 'Escuela Profesional'],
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

  it('el equipo va en orden: asesoría, desarrollo de la página y apoyo de campo (lista)', () => {
    expect(GRUPOS_DEL_EQUIPO.map((grupo) => grupo.id)).toEqual(['asesoria', 'desarrollo', 'apoyo'])
    expect(GRUPOS_DEL_EQUIPO.map((grupo) => grupo.formato)).toEqual([
      'tarjetas',
      'tarjetas',
      'lista',
    ])
    expect(GRUPOS_DEL_EQUIPO.map((grupo) => grupo.personas.length)).toEqual([1, 2, 19])
  })

  it('la asesoría y el desarrollo traen los nombres reales, con su cargo', () => {
    const [asesoria, desarrollo] = GRUPOS_DEL_EQUIPO
    expect(asesoria.personas).toEqual([
      { nombre: 'Magíster Nataly Carbo Bustinza', cargo: 'Docente' },
    ])
    expect(desarrollo.personas.map((persona) => persona.nombre)).toEqual([
      'Cristhian G. Aquino Hermosa',
      'Cristhian H. Cotrado Ancco',
    ])
  })

  it('el apoyo de campo trae los 19 nombres en su orden, con Cristhian H. Cotrado Ancco también aquí', () => {
    const apoyo = GRUPOS_DEL_EQUIPO.find((grupo) => grupo.id === 'apoyo')
    expect(apoyo?.personas.map((persona) => persona.nombre)).toEqual(NOMBRES_APOYO)
    expect(new Set(NOMBRES_APOYO).size).toBe(NOMBRES_APOYO.length)
  })

  it('todas las personas tienen nombre (sin marcadores) y no hay correos, teléfonos ni códigos', () => {
    const personas = GRUPOS_DEL_EQUIPO.flatMap((grupo) => grupo.personas)
    for (const persona of personas) {
      expect(typeof persona.nombre).toBe('string')
      expect(persona.nombre.trim()).not.toBe('')
    }
    expect(JSON.stringify(GRUPOS_DEL_EQUIPO)).not.toMatch(/@|tel:|mailto:|\d{5,}|provisional/i)
  })

  it('los textos fijos traen el pie pedido, sin nombre de universidad', () => {
    expect(TEXTOS_COLABORADORES.pie).toBe(
      'Hecho por alumnos de la promoción 2026 de Ingeniería Ambiental',
    )
    expect('nombrePorDefinir' in TEXTOS_COLABORADORES).toBe(false)
  })

  it('la franja de Inicio tiene su título breve y su enlace a la página', () => {
    expect(TEXTOS_COLABORADORES.tituloFranja).toBe('Con el respaldo de')
    expect(TEXTOS_COLABORADORES.verTodos).toBe('Ver todos los colaboradores')
    expect('notaNiveles' in TEXTOS_COLABORADORES).toBe(false)
  })
})
