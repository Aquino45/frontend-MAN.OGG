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
  // true si el dato aún no es definitivo (p. ej. falta su logo): se marca «Provisional»
  provisional?: boolean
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

// NIVELES (de arriba hacia abajo, de mayor a menor jerarquía): el orden es definitivo.
export const NIVELES_INSTITUCIONALES: NivelInstitucional[] = [
  { id: 'universidad', titulo: 'Universidad', provisional: false },
  { id: 'operaciones', titulo: 'Operaciones', provisional: false },
  { id: 'sostenibilidad', titulo: 'Sostenibilidad', provisional: false },
  { id: 'facultad', titulo: 'Facultad', provisional: false },
  { id: 'escuela', titulo: 'Escuela', provisional: false },
]

export const INSTITUCIONES: Institucion[] = [
  {
    nombre: 'UPeU Universidad Peruana Unión',
    logo: 'upeu',
    enlace: null,
    nivel: 'universidad',
  },
  // Todavía no hay logo de Operaciones: sale como tarjeta de texto marcada «Provisional». Al llegar el logo,
  // se sueltan `operaciones-claro.webp` y `operaciones-oscuro.webp` en `src/assets/colaboradores/` y se quita
  // `provisional`.
  {
    nombre: 'Operaciones',
    logo: 'operaciones',
    enlace: null,
    nivel: 'operaciones',
    provisional: true,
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
