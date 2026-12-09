// Cómo se escriben las cifras de la página: enteros con miles, alturas y CO₂ con su unidad.
// En kg, o en toneladas desde el umbral de las constantes. Funciones puras.
import { KG_POR_TONELADA, REGION_INTERFAZ, UMBRAL_CO2_A_TONELADAS_KG } from '@/config/constantes'
import { formatearMedida } from '@/lib/formatear'

const FORMATO_ENTERO = new Intl.NumberFormat(REGION_INTERFAZ, { maximumFractionDigits: 0 })

export const formatearEntero = (valor: number): string => FORMATO_ENTERO.format(valor)

export const formatearAltura = (metros: number | null): string | null =>
  formatearMedida(metros, 'alturaM')

export function formatearCo2(kg: number): string {
  const enToneladas = Math.abs(kg) >= UMBRAL_CO2_A_TONELADAS_KG
  return enToneladas
    ? (formatearMedida(kg / KG_POR_TONELADA, 'co2AlmacenadoT') ?? '')
    : (formatearMedida(kg, 'co2AlmacenadoKg') ?? '')
}
