// Lectura del valor exacto de una marca de un gráfico: lo que se muestra a la vista mientras el
// cursor está encima de la marca o la marca tiene el foco. Es inmediata, sin animación.
import { useState } from 'react'

export function useLecturaDeMarca() {
  const [lectura, setLectura] = useState<string | null>(null)
  // Lo que se le pone a cada marca para que avise su valor
  const marca = (texto: string) => ({
    onPointerEnter: () => setLectura(texto),
    onPointerLeave: () => setLectura(null),
    onFocus: () => setLectura(texto),
    onBlur: () => setLectura(null),
  })
  return { lectura, marca }
}
