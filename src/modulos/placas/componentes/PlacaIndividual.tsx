// Opción A: elegir un árbol con buscador, ajustar código y nombre, ver la placa y bajarla en PNG.
import { useEffect, useMemo, useRef, useState } from 'react'
import type { ArbolParaPlaca } from '@/api/clienteAdmin'
import {
  FILAS_LISTA_ARBOLES,
  LARGO_MAXIMO_CODIGO,
  LARGO_MAXIMO_NOMBRE,
  PLACA_LIENZO,
  TEXTOS_PLACAS,
} from '@/config/placas'
import { descargar, nombreDeArchivo } from '../lib/archivos'
import { pintarPlaca, placaPng, type RecursosDePlaca } from '../lib/pintarPlaca'
import { datosDePlaca, type DatosDePlaca } from '../lib/rango'
import { urlDeFicha } from '../lib/urlFicha'

const sinTildes = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

const etiquetaDeArbol = (arbol: ArbolParaPlaca) => {
  const marcas = [
    arbol.estado === 'en_revision' && TEXTOS_PLACAS.marcaEnRevision,
    arbol.sin_ubicacion && TEXTOS_PLACAS.marcaSinUbicar,
  ].filter(Boolean)
  const texto = [arbol.codigo, arbol.nombre_comun].filter(Boolean).join(' · ')
  return marcas.length > 0 ? `${texto} (${marcas.join(', ')})` : texto
}

interface PropsPlacaIndividual {
  arboles: readonly ArbolParaPlaca[]
  recursos: RecursosDePlaca
}

export function PlacaIndividual({ arboles, recursos }: PropsPlacaIndividual) {
  const [busqueda, setBusqueda] = useState('')
  const [placa, setPlaca] = useState<DatosDePlaca>({ codigo: '', nombre: '' })
  const [fallo, setFallo] = useState(false)
  const refLienzo = useRef<HTMLCanvasElement>(null)

  const coincidencias = useMemo(() => {
    const buscado = sinTildes(busqueda.trim())
    return arboles.filter(({ codigo, nombre_comun }) =>
      sinTildes(`${codigo} ${nombre_comun ?? ''}`).includes(buscado),
    )
  }, [arboles, busqueda])

  useEffect(() => {
    const lienzo = refLienzo.current
    if (!lienzo) return
    let vigente = true
    pintarPlaca(lienzo, placa, recursos, () => vigente).catch(() => vigente && setFallo(true))
    return () => {
      vigente = false
    }
  }, [placa, recursos])

  const codigo = placa.codigo.trim()
  const listado = arboles.find((arbol) => arbol.codigo === codigo)

  const elegir = (elegido: string) => {
    const arbol = arboles.find((candidato) => candidato.codigo === elegido)
    if (arbol) setPlaca(datosDePlaca(arbol))
  }

  const bajar = async () => {
    setFallo(false)
    try {
      descargar(await placaPng(placa, recursos), nombreDeArchivo(codigo))
    } catch {
      setFallo(true)
    }
  }

  return (
    <section className="placas__opcion" aria-labelledby="placas-individual">
      <h2 id="placas-individual">{TEXTOS_PLACAS.individual}</h2>
      <div className="placas__individual">
        <div className="placas__campos">
          <label>
            {TEXTOS_PLACAS.buscar}
            <input
              type="search"
              value={busqueda}
              onChange={(evento) => setBusqueda(evento.target.value)}
            />
          </label>
          <label>
            {TEXTOS_PLACAS.lista}
            <select
              size={FILAS_LISTA_ARBOLES}
              value={listado ? codigo : ''}
              onChange={(evento) => elegir(evento.target.value)}
            >
              {/* Sin ella se marca solo el primer árbol y pulsarlo no lo elige */}
              <option value="" hidden />
              {coincidencias.map((arbol) => (
                <option key={arbol.codigo} value={arbol.codigo}>
                  {etiquetaDeArbol(arbol)}
                </option>
              ))}
            </select>
          </label>
          {coincidencias.length === 0 && <p role="status">{TEXTOS_PLACAS.sinCoincidencias}</p>}
          <label>
            {TEXTOS_PLACAS.codigo}
            <input
              value={placa.codigo}
              maxLength={LARGO_MAXIMO_CODIGO}
              onChange={(evento) => setPlaca({ ...placa, codigo: evento.target.value })}
            />
          </label>
          <label>
            {TEXTOS_PLACAS.nombre}
            <input
              value={placa.nombre}
              maxLength={LARGO_MAXIMO_NOMBRE}
              onChange={(evento) => setPlaca({ ...placa, nombre: evento.target.value })}
            />
          </label>
          {codigo !== '' && (
            <p className="placas__enlace">
              {TEXTOS_PLACAS.enlaceQr} {urlDeFicha(recursos.urlSitio, codigo)}
            </p>
          )}
          {codigo !== '' && !listado && <p role="alert">{TEXTOS_PLACAS.codigoFueraDelListado}</p>}
          {listado?.estado === 'en_revision' && (
            <p role="alert">{TEXTOS_PLACAS.codigoEnRevision}</p>
          )}
          {listado?.sin_ubicacion && <p role="status">{TEXTOS_PLACAS.codigoSinUbicar}</p>}
          {fallo && <p role="alert">{TEXTOS_PLACAS.errorGenerar}</p>}
          <button type="button" className="boton" disabled={codigo === ''} onClick={bajar}>
            {TEXTOS_PLACAS.descargarPng}
          </button>
        </div>
        <canvas
          ref={refLienzo}
          className="placas__vista-previa"
          width={PLACA_LIENZO.ancho}
          height={PLACA_LIENZO.alto}
          role="img"
          aria-label={TEXTOS_PLACAS.vistaPrevia}
        />
      </div>
    </section>
  )
}
