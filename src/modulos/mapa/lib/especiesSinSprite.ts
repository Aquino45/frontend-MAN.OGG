// Las especies que no tienen un sprite propio y se dibujan con el genérico. Sirve para saber qué
// ilustraciones faltan. Función pura.
import { claveSpriteDeEspecie } from '@/compartido/marca/claveSprite'
import { SPRITE_GENERICO } from '@/config/constantes'
import type { EspecieDelSector } from './especiesDeSector'

export function especiesSinSprite(especies: readonly EspecieDelSector[]): EspecieDelSector[] {
  return especies.filter(
    ({ nombreCientifico, nombreComun }) =>
      claveSpriteDeEspecie(nombreCientifico, nombreComun) === SPRITE_GENERICO,
  )
}
