// Los indicadores de arriba del tablero: cuatro cifras, cada una con una línea que dice qué
// significa o contra qué se compara. Todo se calcula de los árboles visibles.
import { Link } from 'react-router'
import type { ArbolFeature, SectorFeature } from '@/api/cliente'
import { SinDato } from '@/compartido/SinDato'
import { useEnlaceConTransicion } from '@/compartido/useEnlaceConTransicion'
import { TEXTOS_TABLERO } from '@/config/tablero'
import { formatearMedida } from '@/lib/formatear'
import { formatearCo2 } from '../lib/cifrasCo2'
import { dapMedioCm } from '../lib/hallazgos'
import { calcularKpis, especiesPorCantidad, sumarPorSector, type MayorDap } from '../lib/tablero'
import { TarjetaKpi } from './TarjetaKpi'

interface PropsIndicadoresTablero {
  // Los árboles que cumplen todos los filtros
  visibles: readonly ArbolFeature[]
  // Los de todos los sectores que cumplen los demás filtros (para decir en cuántos hay datos)
  porSector: readonly ArbolFeature[]
  sectores: readonly SectorFeature[]
}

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
  // Sin ningún valor de CO₂ no dice «0»: dice que no hay dato
  const co2Valor = (kg: number, tipo: 'almacenado' | 'captura') =>
    kg > 0 ? formatearCo2(kg, tipo) : textos.sinDato

  const sectoresConDatos = sumarPorSector(porSector, sectores, () => 1).filter(
    ({ valor }) => valor > 0,
  ).length
  const especies = especiesPorCantidad(visibles)
  const hayUnaMasComun =
    especies.length > 0 && (especies.length === 1 || especies[0].cantidad > especies[1].cantidad)
  const dapMedio = formatearMedida(dapMedioCm(visibles), 'dapCm')

  return (
    <div className="tablero-kpis">
      <TarjetaKpi
        etiqueta={textos.arboles}
        lineas={[{ valor: entero.format(kpis.arboles) }]}
        nota={textos.contextoArboles
          .replace('{n}', entero.format(sectoresConDatos))
          .replace('{total}', entero.format(sectores.length))}
      />
      <TarjetaKpi
        etiqueta={textos.especies}
        lineas={[{ valor: entero.format(kpis.especies) }]}
        nota={
          hayUnaMasComun
            ? textos.contextoEspecies
                .replace('{especie}', especies[0].comun ?? especies[0].etiqueta)
                .replace('{n}', entero.format(especies[0].cantidad))
            : undefined
        }
      />
      <TarjetaKpi
        etiqueta={textos.mayorDap}
        lineas={[
          {
            valor: kpis.mayorDap ? formatearMedida(kpis.mayorDap.dapCm, 'dapCm') : <SinDato />,
            detalle: kpis.mayorDap ? <DetalleMayorDap mayor={kpis.mayorDap} /> : undefined,
          },
        ]}
        nota={dapMedio ? textos.contextoDap.replace('{valor}', dapMedio) : undefined}
      />
      <TarjetaKpi
        etiqueta={textos.co2}
        simulado={kpis.haySimulado}
        lineas={[{ valor: co2Valor(kpis.co2, 'almacenado') }]}
        nota={
          kpis.captura > 0
            ? textos.contextoCo2.replace('{valor}', formatearCo2(kpis.captura, 'captura'))
            : undefined
        }
      />
    </div>
  )
}
