// Los tiempos del esqueleto de carga viven en MAPA_CARGA: se le pasan al CSS como variables, así
// el reloj del código y el de la animación son el mismo número.
import { MAPA_CARGA } from '@/config/constantes'

export const VARIABLES_DE_CARGA: Record<string, string> = {
  '--esqueleto-fundido-duracion': `${MAPA_CARGA.fundidoMs}ms`,
  '--esqueleto-brillo-duracion': `${MAPA_CARGA.brilloMs}ms`,
}
