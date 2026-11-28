// El renglón donde se lee el valor exacto de la marca que se está mirando. Es para la vista: quien
// usa lector de pantalla ya recibe ese mismo texto como nombre de la marca, y por eso va oculto
// para él (si no, lo oiría dos veces).
import { TEXTOS_TABLERO } from '@/config/tablero'

export function LecturaDeMarca({ lectura }: { lectura: string | null }) {
  return (
    <p className="tablero-lectura" aria-hidden="true" data-activa={lectura ? 'si' : undefined}>
      {lectura ?? TEXTOS_TABLERO.lectura.ayuda}
    </p>
  )
}
