// Cuántos árboles publicados hay en cada tramo de altura; los que no tienen medida se avisan aparte.
import { TEXTOS_BLOQUES_CIFRAS } from '@/config/tablero'
import type { DistribucionAlturas, TramoAltura } from '../lib/distribucionAlturas'
import { alternativaDe } from '../lib/graficos'
import { formatearEntero } from '../lib/formatos'
import { BarrasHorizontales } from './BarrasHorizontales'
import { MarcoGrafico } from './MarcoGrafico'

const textos = TEXTOS_BLOQUES_CIFRAS.alturas

function etiquetaDe({ desde, hasta }: TramoAltura): string {
  const plantilla = desde === null ? textos.menosDe : hasta === null ? textos.desde : textos.entre
  return plantilla.replace('{desde}', String(desde)).replace('{hasta}', String(hasta))
}

export function BloqueAlturas({ distribucion }: { distribucion: DistribucionAlturas }) {
  const { tramos, medidos, sinMedida } = distribucion
  // Sin ningún árbol medido no hay gráfico: la tarjeta dice «Sin dato»
  const filas = (medidos === 0 ? [] : tramos).map((tramo) => {
    const etiqueta = etiquetaDe(tramo)
    const texto = formatearEntero(tramo.cantidad)
    return { clave: etiqueta, etiqueta, valor: tramo.cantidad, texto, celdas: [texto] }
  })
  const notaSinMedida =
    sinMedida === 0
      ? ''
      : sinMedida === 1
        ? textos.sinMedidaUno
        : textos.sinMedida.replace('{n}', formatearEntero(sinMedida))
  return (
    <MarcoGrafico
      nivel={2}
      titulo={textos.titulo}
      descripcion={textos.descripcion}
      columnas={[textos.columna, textos.valor]}
      filas={filas}
      alternativa={alternativaDe(textos.titulo, filas)}
      nota={[textos.soloPublicados, notaSinMedida].filter(Boolean).join('. ')}
    >
      <BarrasHorizontales filas={filas} />
    </MarcoGrafico>
  )
}
