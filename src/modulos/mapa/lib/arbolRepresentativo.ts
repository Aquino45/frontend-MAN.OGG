// El árbol que abre la cartilla de una especie: el primero con foto y, si ninguno la tiene, el primero
// por código. «Primero» sigue el orden de los códigos, no el de llegada de la API. Su código solo va
// en la URL, nunca en pantalla. Función pura.
import type { ArbolResumen } from '@/api/cliente'
import { REGION_INTERFAZ } from '@/config/constantes'

const tieneFoto = (arbol: Pick<ArbolResumen, 'foto_miniatura_url'>) =>
  Boolean(arbol.foto_miniatura_url?.trim())

export function codigoRepresentativo(
  arboles: readonly Pick<ArbolResumen, 'codigo' | 'foto_miniatura_url'>[],
): string | null {
  const porCodigo = [...arboles].sort((a, b) =>
    a.codigo.localeCompare(b.codigo, REGION_INTERFAZ, { numeric: true }),
  )
  return (porCodigo.find(tieneFoto) ?? porCodigo[0])?.codigo ?? null
}
