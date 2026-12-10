import { describe, expect, it } from 'vitest'
import { GRUPOS_DEL_EQUIPO, INSTITUCIONES, NIVELES_INSTITUCIONALES } from './colaboradores'
import { TEXTOS_COLABORADORES } from './constantes'

// Como en el Excel: un subgrupo por equipo de campo, con sus nombres en orden
const SUBGRUPOS_ESPERADOS = [
  [
    'Grupo 1',
    [
      'Brenda Allison Peralta Vasquez',
      'Cristhian Harold Cotrado Ancco',
      'Yasumi Leslie Castañeda Lopez',
    ],
  ],
  [
    'Grupo 2',
    [
      'Aner Efrid Chiclayo Chavez',
      'Efrain Santi Ccoto Delgado',
      'Jandy Jesus Villodas Vergara',
      'Nixon Ernesto Melendez Soria',
    ],
  ],
  [
    'Grupo 3',
    [
      'Hellen Celeste Meza Yauri',
      'Giancarlo Edu Mayhuire Zuñiga',
      'Luz Andrea Varillas Berrocal',
      'Esteban Antonio Varillas Berrocal',
    ],
  ],
  [
    'Grupo 4',
    [
      'Luis Angel Zanabria Arocutipa',
      'Nicson Gerard Quispe Hancco',
      'Dannitza Becket Mamani Aguilar',
    ],
  ],
  [
    'Grupo 5',
    [
      'Ursula Brigit Obispo Orozco',
      'Jeanpier Campos Huamani',
      'Lia Esmeralda Adama Wisa',
      'Adriana Katherine Salsavilca Luyo',
      'Samantha Vilma Casas Gutierrez',
    ],
  ],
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

  it('el equipo va en orden: asesoría, desarrollo de la página y levantamiento de campo (en grupos)', () => {
    expect(GRUPOS_DEL_EQUIPO.map((grupo) => grupo.id)).toEqual(['asesoria', 'desarrollo', 'apoyo'])
    expect(GRUPOS_DEL_EQUIPO.map((grupo) => grupo.formato)).toEqual([
      'tarjetas',
      'tarjetas',
      'grupos',
    ])
    expect(GRUPOS_DEL_EQUIPO.map((grupo) => grupo.personas.length)).toEqual([1, 2, 0])
    expect(GRUPOS_DEL_EQUIPO[2].titulo).toBe('Levantamiento de campo')
  })

  it('la docente es «M.Sc. Nataly Carbo Bustinza», con cargo «Docente»', () => {
    expect(GRUPOS_DEL_EQUIPO[0].personas).toEqual([
      { nombre: 'M.Sc. Nataly Carbo Bustinza', cargo: 'Docente' },
    ])
  })

  it('el desarrollo trae las etiquetas «Deb 1» y «Deb 2» como campo editable de cada persona', () => {
    expect(GRUPOS_DEL_EQUIPO[1].personas).toEqual([
      {
        etiqueta: 'Deb 1',
        nombre: 'Cristhian G. Aquino Hermosa',
        cargo: 'Estudiante de Ingeniería de Sistemas · 8.° ciclo',
      },
      {
        etiqueta: 'Deb 2',
        nombre: 'Cristhian H. Cotrado Ancco',
        cargo: 'Bachiller en Ingeniería Ambiental',
      },
    ])
  })

  it('el levantamiento de campo es un arreglo de grupos {titulo, personas[]}, en el orden del Excel', () => {
    const levantamiento = GRUPOS_DEL_EQUIPO[2]
    expect(
      levantamiento.subgrupos?.map((subgrupo) => [
        subgrupo.titulo,
        subgrupo.personas.map((persona) => persona.nombre),
      ]),
    ).toEqual(SUBGRUPOS_ESPERADOS)
    expect(levantamiento.subgrupos?.flatMap((subgrupo) => subgrupo.personas)).toHaveLength(19)
  })

  it('el texto del levantamiento es el técnico pedido', () => {
    expect(GRUPOS_DEL_EQUIPO[2].descripcion).toBe(
      'Levantamiento de campo: identificación taxonómica, medición dasométrica y georreferenciación de los individuos arbóreos del campus.',
    )
    expect(JSON.stringify(GRUPOS_DEL_EQUIPO)).not.toMatch(/Compañeros|Excel|Apoyo de campo/)
  })

  it('todas las personas tienen nombre y no hay correos, teléfonos ni códigos', () => {
    const personas = GRUPOS_DEL_EQUIPO.flatMap((grupo) => [
      ...grupo.personas,
      ...(grupo.subgrupos?.flatMap((subgrupo) => subgrupo.personas) ?? []),
    ])
    expect(personas.length).toBe(22)
    for (const persona of personas) expect(persona.nombre.trim()).not.toBe('')
    expect(JSON.stringify(GRUPOS_DEL_EQUIPO)).not.toMatch(/@|tel:|mailto:|\d{5,}|provisional/i)
  })

  it('los textos fijos traen el pie pedido, sin nombre de universidad', () => {
    expect(TEXTOS_COLABORADORES.pie).toBe(
      'Hecho por alumnos de la promoción 2026 de Ingeniería Ambiental',
    )
    expect('nombrePorDefinir' in TEXTOS_COLABORADORES).toBe(false)
  })

  it('la franja de Inicio tiene su título breve y su enlace a la página', () => {
    expect(TEXTOS_COLABORADORES.tituloFranja).toBe('Colaboradores')
    expect(TEXTOS_COLABORADORES.verTodos).toBe('Ver todos los colaboradores')
    expect('notaNiveles' in TEXTOS_COLABORADORES).toBe(false)
  })
})
