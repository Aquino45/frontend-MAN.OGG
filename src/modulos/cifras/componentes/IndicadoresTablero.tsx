// Los indicadores de arriba del tablero: cuatro cifras, cada una con una línea que dice qué
// significa o contra qué se compara. Campo y ejemplo salen siempre por separado; un origen sin
// árboles en la selección no aparece. Todo se calcula de los árboles visibles.
import { Link } from 'react-router'
import type { ArbolFeature, SectorFeature } from '@/api/cliente'
import { SinDato } from '@/compartido/SinDato'
import { useEnlaceConTransicion } from '@/compartido/useEnlaceConTransicion'
import { TEXTOS_TABLERO } from '@/config/tablero'
import { formatearMedida } from '@/lib/formatear'
import { formatearCo2 } from '../lib/cifrasCo2'
import { dapMedioCm, origenDelHallazgo } from '../lib/hallazgos'
import { calcularKpis, especiesPorCantidad, sumarPorSector, type MayorDap } from '../lib/tablero'
import { TarjetaKpi, type LineaKpi, type OrigenDeLinea } from './TarjetaKpi'

interface PropsIndicadoresTablero {
  // Los árboles que cumplen todos los filtros
  visibles: readonly ArbolFeature[]
  // Los de todos los sectores que cumplen los demás filtros (para decir en cuántos hay datos)
  porSector: readonly ArbolFeature[]
  sectores: readonly SectorFeature[]
}

const ORIGENES: readonly OrigenDeLinea[] = ['campo', 'ejemplo']
const entero = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 0 })

function DetalleMayorDap({ mayor }: { mayor: MayorDap }) {
  const conTransicion = useEnlaceConTransicion()
  return (
    <>
      <Link
        to={mayor.enlace}
        onClick={conTransicion}
        aria-label={TEXTOS_TABLERO.kpis.verCartilla.replace('{codigo}', mayor.codigo)}
      >
        {mayor.codigo}
      </Link>
      {mayor.especie && <em>{mayor.especie}</em>}
    </>
  )
}

export function IndicadoresTablero({ visibles, porSector, sectores }: PropsIndicadoresTablero) {
  const textos = TEXTOS_TABLERO.kpis
  const kpis = calcularKpis(visibles)
  const origenesPresentes = ORIGENES.filter((origen) => kpis.arboles[origen] > 0)
  const lineasPorOrigen = (valorDe: (origen: OrigenDeLinea) => string): LineaKpi[] =>
    origenesPresentes.map((origen) => ({ origen, valor: valorDe(origen) }))
  // Un origen sin ningún valor de CO₂ no dice «0»: dice que no hay dato
  const co2Valor = (kg: number, tipo: 'almacenado' | 'captura') =>
    kg > 0 ? formatearCo2(kg, tipo) : textos.sinDato

  const sectoresConCampo = sumarPorSector(porSector, sectores, () => 1).filter(
    ({ campo }) => campo > 0,
  ).length
  // El contexto de cada cifra habla de los árboles de campo si los hay; si no, de los de ejemplo.
  // Nunca los suma, y dice de cuáles habla.
  const origen = origenDelHallazgo(kpis.arboles.campo, kpis.arboles.ejemplo) ?? 'campo'
  const delOrigen = visibles.filter(({ properties }) => properties.demo === (origen === 'ejemplo'))
  const especiesDelOrigen = especiesPorCantidad(delOrigen)
  const hayUnaMasComun =
    especiesDelOrigen.length > 0 &&
    (especiesDelOrigen.length === 1 ||
      especiesDelOrigen[0].cantidad > especiesDelOrigen[1].cantidad)
  const dapMedio = formatearMedida(dapMedioCm(delOrigen), 'dapCm')
  const capturas = origenesPresentes
    .filter((unOrigen) => kpis.captura[unOrigen] > 0)
    .map((unOrigen) =>
      textos.valorDeOrigen
        .replace('{valor}', formatearCo2(kpis.captura[unOrigen], 'captura'))
        .replace('{origen}', textos[unOrigen]),
    )

  return (
    <div className="tablero-kpis">
      <TarjetaKpi
        etiqueta={textos.arboles}
        lineas={lineasPorOrigen((origen) => entero.format(kpis.arboles[origen]))}
        nota={textos.contextoArboles
          .replace('{n}', entero.format(sectoresConCampo))
          .replace('{total}', entero.format(sectores.length))}
      />
      <TarjetaKpi
        etiqueta={textos.especies}
        lineas={[{ valor: entero.format(kpis.especies.total) }]}
        nota={
          hayUnaMasComun
            ? textos.contextoEspecies
                .replace('{origen}', textos[origen])
                .replace('{especie}', especiesDelOrigen[0].comun ?? especiesDelOrigen[0].etiqueta)
                .replace('{n}', entero.format(especiesDelOrigen[0].cantidad))
            : undefined
        }
      />
      <TarjetaKpi
        etiqueta={textos.mayorDap}
        lineas={origenesPresentes.map((origen) => {
          const mayor = kpis.mayorDap[origen]
          return {
            origen,
            valor: mayor ? formatearMedida(mayor.dapCm, 'dapCm') : <SinDato />,
            detalle: mayor ? <DetalleMayorDap mayor={mayor} /> : undefined,
          }
        })}
        nota={
          dapMedio
            ? textos.contextoDap.replace('{origen}', textos[origen]).replace('{valor}', dapMedio)
            : undefined
        }
      />
      <TarjetaKpi
        etiqueta={textos.co2}
        simulado={kpis.haySimulado}
        lineas={lineasPorOrigen((origen) => co2Valor(kpis.co2[origen], 'almacenado'))}
        nota={
          capturas.length > 0
            ? textos.contextoCo2.replace('{valores}', capturas.join(' · '))
            : undefined
        }
      />
    </div>
  )
}
