// Opción B: sector y rango de códigos; un PNG por árbol dentro de un .zip, con barra de progreso.
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import type { ArbolFeature } from '@/api/cliente'
import { PREFIJO_ARCHIVO_ZIP, TEXTOS_PLACAS } from '@/config/placas'
import { descargar, zipDePlacas } from '../lib/archivos'
import { placaPng, type RecursosDePlaca } from '../lib/pintarPlaca'
import {
  codigosDelRango,
  sectoresDeCodigos,
  separarPorExistencia,
  type ErrorDeRango,
} from '../lib/rango'

const MENSAJES_DE_RANGO: Record<ErrorDeRango, string> = {
  incompleto: TEXTOS_PLACAS.rangoIncompleto,
  formato: TEXTOS_PLACAS.rangoFormato,
  letras: TEXTOS_PLACAS.rangoLetras,
  invertido: TEXTOS_PLACAS.rangoInvertido,
}

type Generacion =
  | { estado: 'inactiva' | 'lista' | 'fallo' }
  | { estado: 'generando'; hechas: number; total: number }

interface PropsPlacasEnBloque {
  arboles: readonly ArbolFeature[]
  recursos: RecursosDePlaca
}

export function PlacasEnBloque({ arboles, recursos }: PropsPlacasEnBloque) {
  const sectores = useMemo(() => sectoresDeCodigos(arboles), [arboles])
  const [sectorElegido, setSector] = useState('')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [generacion, setGeneracion] = useState<Generacion>({ estado: 'inactiva' })
  // Salir de la página corta la generación y no descarga nada
  const refCorte = useRef<AbortController | null>(null)
  useEffect(() => () => refCorte.current?.abort(), [])

  const sector = sectorElegido || (sectores[0] ?? '')
  const rango = codigosDelRango(sector, desde, hasta)
  const resumen = 'codigos' in rango ? separarPorExistencia(rango.codigos, arboles) : null
  const sinNombre = resumen?.placas.filter((placa) => placa.nombre === '') ?? []
  const generando = generacion.estado === 'generando'

  const cambiar = (poner: (valor: string) => void) => (evento: { target: { value: string } }) => {
    poner(evento.target.value)
    setGeneracion({ estado: 'inactiva' })
  }

  const generar = async (evento: FormEvent) => {
    evento.preventDefault()
    if (!resumen || resumen.placas.length === 0) return
    const { placas } = resumen
    const corte = new AbortController()
    refCorte.current = corte
    setGeneracion({ estado: 'generando', hechas: 0, total: placas.length })
    try {
      const zip = await zipDePlacas(placas, {
        pintar: (placa) => placaPng(placa, recursos),
        alProgresar: (hechas) =>
          setGeneracion({ estado: 'generando', hechas, total: placas.length }),
        signal: corte.signal,
      })
      const [primera, ultima] = [placas[0].codigo, placas[placas.length - 1].codigo]
      descargar(zip, `${PREFIJO_ARCHIVO_ZIP}${primera}_${ultima}.zip`)
      setGeneracion({ estado: 'lista' })
    } catch {
      if (!corte.signal.aborted) setGeneracion({ estado: 'fallo' })
    }
  }

  return (
    <section className="placas__opcion" aria-labelledby="placas-bloque">
      <h2 id="placas-bloque">{TEXTOS_PLACAS.bloque}</h2>
      <form className="placas__campos" onSubmit={generar}>
        <label>
          {TEXTOS_PLACAS.sector}
          <select value={sector} disabled={generando} onChange={cambiar(setSector)}>
            {sectores.map((opcion) => (
              <option key={opcion} value={opcion}>
                {opcion}
              </option>
            ))}
          </select>
        </label>
        <label>
          {TEXTOS_PLACAS.desde}
          <input value={desde} disabled={generando} onChange={cambiar(setDesde)} />
        </label>
        <label>
          {TEXTOS_PLACAS.hasta}
          <input value={hasta} disabled={generando} onChange={cambiar(setHasta)} />
        </label>
        {'error' in rango && <p role="status">{MENSAJES_DE_RANGO[rango.error]}</p>}
        {resumen && (
          <p role="status">
            {TEXTOS_PLACAS.placasPorGenerar} {resumen.placas.length}
          </p>
        )}
        {resumen && resumen.faltantes.length > 0 && (
          <p className="placas__codigos">
            {TEXTOS_PLACAS.faltantes} {resumen.faltantes.join(', ')}
          </p>
        )}
        {sinNombre.length > 0 && (
          <p className="placas__codigos">
            {TEXTOS_PLACAS.sinNombre} {sinNombre.map((placa) => placa.codigo).join(', ')}
          </p>
        )}
        <button
          type="submit"
          className="boton"
          disabled={generando || !resumen || resumen.placas.length === 0}
        >
          {TEXTOS_PLACAS.generarZip}
        </button>
        {generacion.estado === 'generando' && (
          <label>
            {TEXTOS_PLACAS.progreso}: {generacion.hechas} / {generacion.total}
            <progress value={generacion.hechas} max={generacion.total} />
          </label>
        )}
        {generacion.estado === 'lista' && <p role="status">{TEXTOS_PLACAS.listo}</p>}
        {generacion.estado === 'fallo' && <p role="alert">{TEXTOS_PLACAS.errorGenerar}</p>}
      </form>
    </section>
  )
}
