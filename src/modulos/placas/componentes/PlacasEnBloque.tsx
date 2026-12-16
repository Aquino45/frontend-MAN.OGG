// Opción B: rango de códigos del sector elegido; un PNG por árbol dentro de un .zip, con barra de progreso.
import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { ArbolParaPlaca } from '@/api/clienteAdmin'
import { PREFIJO_ARCHIVO_ZIP, TEXTOS_PLACAS } from '@/config/placas'
import { descargar, zipDePlacas } from '../lib/archivos'
import { placaPng, type RecursosDePlaca } from '../lib/pintarPlaca'
import {
  codigosDelRango,
  prefijoDeSector,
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
  arboles: readonly ArbolParaPlaca[]
  recursos: RecursosDePlaca
  // Para que no se cambie de sector (y se corte el .zip) a media generación
  alGenerar: (generando: boolean) => void
}

export function PlacasEnBloque({ arboles, recursos, alGenerar }: PropsPlacasEnBloque) {
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [generacion, setGeneracion] = useState<Generacion>({ estado: 'inactiva' })
  // Salir de la página corta la generación y no descarga nada
  const refCorte = useRef<AbortController | null>(null)
  useEffect(() => () => refCorte.current?.abort(), [])

  const rango = codigosDelRango(prefijoDeSector(arboles), desde, hasta)
  const resumen = 'codigos' in rango ? separarPorExistencia(rango.codigos, arboles) : null
  const sinNombre = resumen?.placas.filter((placa) => placa.nombre === '') ?? []
  const generando = generacion.estado === 'generando'
  useEffect(() => {
    alGenerar(generando)
    return () => alGenerar(false)
  }, [generando, alGenerar])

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
        {resumen && resumen.enRevision.length > 0 && (
          <p className="placas__codigos">
            {TEXTOS_PLACAS.enRevision} {resumen.enRevision.join(', ')}
          </p>
        )}
        {resumen && resumen.sinUbicar.length > 0 && (
          <p className="placas__codigos">
            {TEXTOS_PLACAS.sinUbicar} {resumen.sinUbicar.join(', ')}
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
