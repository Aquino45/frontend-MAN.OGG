// LOS COLABORADORES DE LA PÁGINA «COLABORADORES»: el único lugar donde se agregan, quitan o reordenan
// instituciones, logos y personas. Ningún componente se toca para eso: el orden de cada lista es el orden
// en pantalla.
//
// Logos: cada `logo` es el nombre de dos archivos de `src/assets/colaboradores/`:
// `<logo>-claro.webp` (para el tema claro) y `<logo>-oscuro.webp` (para el oscuro), con fondo transparente.

export interface NivelInstitucional {
  id: string
  titulo: string
  // true mientras el orden y los niveles no estén confirmados: la página lo marca como provisional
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
  // null mientras no se sepa: la página dice «Nombre por definir» y lo marca como provisional
  nombre: string | null
  cargo: string | null
}

export interface GrupoDelEquipo {
  id: string
  titulo: string
  descripcion?: string
  // «tarjetas»: una tarjeta por persona; «lista»: solo una lista de nombres
  formato: 'tarjetas' | 'lista'
  personas: Persona[]
}

// NIVELES (de arriba hacia abajo). PROVISIONALES hasta que se confirme el orden.
export const NIVELES_INSTITUCIONALES: NivelInstitucional[] = [
  { id: 'universidad', titulo: 'Universidad', provisional: true },
  { id: 'facultad', titulo: 'Facultad', provisional: true },
  { id: 'programas', titulo: 'Programas y áreas', provisional: true },
]

export const INSTITUCIONES: Institucion[] = [
  {
    nombre: 'UPeU Universidad Peruana Unión',
    logo: 'upeu',
    enlace: null,
    nivel: 'universidad',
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
    nivel: 'programas',
    contornoEnOscuro: true,
  },
  {
    nombre: 'UPeU Sostenibilidad Ambiental',
    logo: 'sostenibilidad-ambiental',
    enlace: null,
    nivel: 'programas',
  },
]

// EL EQUIPO, en este orden. Los nombres están por definir: no se inventa ninguno.
export const GRUPOS_DEL_EQUIPO: GrupoDelEquipo[] = [
  {
    id: 'asesoria',
    titulo: 'Asesoría',
    formato: 'tarjetas',
    personas: [{ nombre: null, cargo: 'Asesora' }],
  },
  {
    id: 'desarrollo',
    titulo: 'Desarrollo de la página web',
    formato: 'tarjetas',
    personas: [
      { nombre: null, cargo: 'Desarrollo de la página web' },
      { nombre: null, cargo: 'Desarrollo de la página web' },
    ],
  },
  {
    id: 'apoyo',
    titulo: 'Apoyo de campo',
    descripcion: 'Compañeros que censaron los árboles y entregaron los datos en Excel.',
    formato: 'lista',
    personas: [
      { nombre: null, cargo: null },
      { nombre: null, cargo: null },
      { nombre: null, cargo: null },
    ],
  },
]
