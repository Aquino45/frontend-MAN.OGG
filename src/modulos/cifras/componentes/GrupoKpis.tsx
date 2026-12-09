// El resumen del tablero: seis tarjetas con su mini gráfico.
import { Link } from 'react-router'
import type { ArbolFeature, SectorFeature } from '@/api/cliente'
import { SinDato } from '@/compartido/SinDato'
import { useEnlaceConTransicion } from '@/compartido/useEnlaceConTransicion'
import { CANTIDAD_ESPECIES_DONA, TEXTOS_TABLERO } from '@/config/tablero'
import { formatearMedida } from '@/lib/formatear'
import { formatearCo2 } from '../lib/cifrasCo2'
import {
  agruparEspecies,
  calcularKpis,
  especiesPorCantidad,
  sumarPorSector,
  type MayorDap,
  type ProporcionNativas,
} from '../lib/tablero'
import { Aparece } from './Aparece'
import { MiniBarras, MiniColumnas, MiniProporciones, MiniPuntosDap } from './MiniGraficos'
import { TarjetaKpi, type LineaKpi } from './TarjetaKpi'

interface PropsGrupoKpis {
  // Los árboles que cumplen todos los filtros
  visibles: readonly ArbolFeature[]
  // Los de todos los sectores que cumplen los demás filtros (para comparar sectores en los minis)
  porSector: readonly ArbolFeature[]
  todos: readonly ArbolFeature[]
  sectores: readonly SectorFeature[]
  sectorElegido: number | null
  // Cambia con los filtros: hace entrar los valores nuevos con un fundido
  clave: string
}

const PORCENTAJE = 100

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

function lineasNativas(nativas: ProporcionNativas | null): {
  lineas: LineaKpi[]
  filas: { valor: number; clase: string }[][]
} {
  if (nativas === null) return { lineas: [], filas: [] }
  return {
    lineas: [
      {
        valor: `${entero.format((nativas.nativas / nativas.total) * PORCENTAJE)} %`,
        detalle: TEXTOS_TABLERO.kpis.nativasDe
          .replace('{n}', String(nativas.nativas))
          .replace('{total}', String(nativas.total)),
      },
    ],
    filas: [
      [
        { valor: nativas.nativas, clase: 'mini-nativa' },
        { valor: nativas.exoticas, clase: 'mini-exotica' },
        { valor: nativas.sinDato, clase: 'mini-sin-dato' },
      ],
    ],
  }
}

export function GrupoKpis({
  visibles,
  porSector,
  todos,
  sectores,
  sectorElegido,
  clave,
}: PropsGrupoKpis) {
  const textos = TEXTOS_TABLERO.kpis
  const kpis = calcularKpis(visibles)

  const columnas = (medida: Parameters<typeof sumarPorSector>[2]) =>
    sumarPorSector(porSector, sectores, medida).map(({ sectorId, valor }) => ({
      valor,
      elegida: sectorId === sectorElegido,
    }))

  const orden = especiesPorCantidad(todos)
  const barrasEspecies = agruparEspecies(visibles, CANTIDAD_ESPECIES_DONA, orden).map((fila) => ({
    valor: fila.cantidad,
    serie: fila.serie,
  }))
  const mayor = kpis.mayorDap
  const lineasDap: LineaKpi[] =
    kpis.arboles === 0
      ? []
      : [
          {
            valor: mayor ? formatearMedida(mayor.dapCm, 'dapCm') : <SinDato />,
            detalle: mayor ? <DetalleMayorDap mayor={mayor} /> : undefined,
          },
        ]
  const puntosDap = visibles
    .filter(({ properties }) => properties.dap_cm !== null)
    .map(({ properties }) => ({
      dapCm: properties.dap_cm ?? 0,
      resaltado: properties.codigo === mayor?.codigo,
    }))
  const nativas = lineasNativas(kpis.nativas)
  // Sin ningún valor de CO₂ no dice «0»: dice que no hay dato
  const co2Valor = (kg: number, tipo: 'almacenado' | 'captura') =>
    kg > 0 ? formatearCo2(kg, tipo) : textos.sinDato

  return (
    <Aparece clave={clave}>
      <div className="tablero-kpis">
        <TarjetaKpi
          etiqueta={textos.arboles}
          lineas={kpis.arboles > 0 ? [{ valor: entero.format(kpis.arboles) }] : []}
          mini={<MiniColumnas columnas={columnas(() => 1)} />}
        />
        <TarjetaKpi
          etiqueta={textos.especies}
          lineas={[{ valor: entero.format(kpis.especies) }]}
          mini={<MiniBarras barras={barrasEspecies} />}
        />
        <TarjetaKpi
          etiqueta={textos.co2}
          simulado={kpis.haySimulado}
          lineas={kpis.arboles > 0 ? [{ valor: co2Valor(kpis.co2, 'almacenado') }] : []}
          mini={<MiniColumnas columnas={columnas((p) => p.co2_almacenado_kg)} />}
        />
        <TarjetaKpi
          etiqueta={textos.captura}
          simulado={kpis.haySimulado}
          lineas={kpis.arboles > 0 ? [{ valor: co2Valor(kpis.captura, 'captura') }] : []}
          mini={<MiniColumnas columnas={columnas((p) => p.co2_captura_anual_kg)} />}
        />
        <TarjetaKpi
          etiqueta={textos.mayorDap}
          lineas={lineasDap}
          mini={<MiniPuntosDap puntos={puntosDap} />}
        />
        <TarjetaKpi
          etiqueta={textos.nativas}
          lineas={nativas.lineas}
          mini={<MiniProporciones filas={nativas.filas} />}
        />
      </div>
    </Aparece>
  )
}
