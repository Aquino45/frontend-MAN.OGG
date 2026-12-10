// LOS COLABORADORES DE LA PÁGINA «COLABORADORES»: el único lugar donde se agregan, quitan o reordenan
// instituciones, logos y personas. Ningún componente se toca para eso: el orden de cada lista es el orden
// en pantalla.
//
// Logos: cada `logo` es el nombre de dos archivos de `src/assets/colaboradores/`:
// `<logo>-claro.webp` (para el tema claro) y `<logo>-oscuro.webp` (para el oscuro), con fondo transparente.

export interface NivelInstitucional {
  id: string
  titulo: string
  // true si el nivel aún no está confirmado: se marca como provisional
  provisional: boolean
}

export interface Institucion {
  // También es el texto alternativo del logo
  nombre: string
  // Nombre base de los archivos del logo (sin `-claro.webp` ni `-oscuro.webp`)
  logo: string
  // null si todavía no hay enlace: el logo se muestra sin enlace
  enlace: string | null
  // `id` de uno de los niveles
  nivel: string
  // true si el logo necesita un halo claro en el tema oscuro (su borde se pierde sobre el fondo)
  contornoEnOscuro?: boolean
}

export interface Persona {
  // Rótulo pequeño sobre el nombre (por ejemplo «Deb 1»); sin él, la persona sale sin rótulo
  etiqueta?: string
  nombre: string
  cargo: string | null
}

// Un subgrupo del equipo, como en el Excel: un título («Grupo 1») y sus personas, en orden
export interface SubgrupoDelEquipo {
  titulo: string
  personas: Persona[]
}

export interface GrupoDelEquipo {
  id: string
  titulo: string
  descripcion?: string
  // «tarjetas»: una tarjeta por persona; «lista»: solo una lista de nombres;
  // «grupos»: una tarjeta por subgrupo (`subgrupos`), cada una con su título y su lista
  formato: 'tarjetas' | 'lista' | 'grupos'
  personas: Persona[]
  // Solo con formato «grupos»; `personas` queda vacío
  subgrupos?: SubgrupoDelEquipo[]
}

// NIVELES (de arriba hacia abajo, de mayor a menor jerarquía): el orden es definitivo.
export const NIVELES_INSTITUCIONALES: NivelInstitucional[] = [
  { id: 'universidad', titulo: 'Universidad', provisional: false },
  { id: 'sostenibilidad', titulo: 'Sostenibilidad', provisional: false },
  { id: 'facultad', titulo: 'Facultad', provisional: false },
  { id: 'escuela', titulo: 'Escuela Profesional', provisional: false },
]

export const INSTITUCIONES: Institucion[] = [
  {
    nombre: 'UPeU Universidad Peruana Unión',
    logo: 'upeu',
    enlace: null,
    nivel: 'universidad',
  },
  {
    nombre: 'UPeU Sostenibilidad Ambiental',
    logo: 'sostenibilidad-ambiental',
    enlace: null,
    nivel: 'sostenibilidad',
  },
  {
    nombre: 'UPeU Facultad de Ingeniería y Arquitectura',
    logo: 'facultad-ingenieria-arquitectura',
    enlace: null,
    nivel: 'facultad',
  },
  {
    nombre: 'Ingeniería Ambiental UPeU',
    logo: 'ingenieria-ambiental',
    enlace: null,
    nivel: 'escuela',
    contornoEnOscuro: true,
  },
]

// EL EQUIPO, en este orden. Solo nombres y cargo: sin códigos de alumno, correos ni teléfonos.
export const GRUPOS_DEL_EQUIPO: GrupoDelEquipo[] = [
  {
    id: 'asesoria',
    titulo: 'Asesoría',
    formato: 'tarjetas',
    personas: [{ nombre: 'M.Sc. Nataly Carbo Bustinza', cargo: 'Docente' }],
  },
  {
    id: 'desarrollo',
    titulo: 'Desarrollo de la página web',
    formato: 'tarjetas',
    personas: [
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
    ],
  },
  {
    id: 'apoyo',
    titulo: 'Levantamiento de campo',
    descripcion:
      'Levantamiento de campo: identificación taxonómica, medición dasométrica y georreferenciación de los individuos arbóreos del campus.',
    formato: 'grupos',
    personas: [],
    subgrupos: [
      {
        titulo: 'Grupo 1',
        personas: [
          { nombre: 'Brenda Allison Peralta Vasquez', cargo: null },
          { nombre: 'Cristhian Harold Cotrado Ancco', cargo: null },
          { nombre: 'Yasumi Leslie Castañeda Lopez', cargo: null },
        ],
      },
      {
        titulo: 'Grupo 2',
        personas: [
          { nombre: 'Aner Efrid Chiclayo Chavez', cargo: null },
          { nombre: 'Efrain Santi Ccoto Delgado', cargo: null },
          { nombre: 'Jandy Jesus Villodas Vergara', cargo: null },
          { nombre: 'Nixon Ernesto Melendez Soria', cargo: null },
        ],
      },
      {
        titulo: 'Grupo 3',
        personas: [
          { nombre: 'Hellen Celeste Meza Yauri', cargo: null },
          { nombre: 'Giancarlo Edu Mayhuire Zuñiga', cargo: null },
          { nombre: 'Luz Andrea Varillas Berrocal', cargo: null },
          { nombre: 'Esteban Antonio Varillas Berrocal', cargo: null },
        ],
      },
      {
        titulo: 'Grupo 4',
        personas: [
          { nombre: 'Luis Angel Zanabria Arocutipa', cargo: null },
          { nombre: 'Nicson Gerard Quispe Hancco', cargo: null },
          { nombre: 'Dannitza Becket Mamani Aguilar', cargo: null },
        ],
      },
      {
        titulo: 'Grupo 5',
        personas: [
          { nombre: 'Ursula Brigit Obispo Orozco', cargo: null },
          { nombre: 'Jeanpier Campos Huamani', cargo: null },
          { nombre: 'Lia Esmeralda Adama Wisa', cargo: null },
          { nombre: 'Adriana Katherine Salsavilca Luyo', cargo: null },
          { nombre: 'Samantha Vilma Casas Gutierrez', cargo: null },
        ],
      },
    ],
  },
]
