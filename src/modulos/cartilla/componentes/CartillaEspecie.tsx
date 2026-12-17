// Cartilla de una especie: nombre, foto, altura, CO₂, historia y datos curiosos (de la ficha de la API). No pide datos: recibe la
// especie ya calculada. De un árbol solo muestra su código por ubicación (S01-A001), y únicamente cuando
// se abre desde un árbol concreto; no muestra estado, DAP ni ubicación.
import type { Ref } from 'react'
import { totalDeArboles } from '@/compartido/conteos'
import { SinDato } from '@/compartido/SinDato'
import { textoArboles } from '@/compartido/textosConteos'
import { NOMBRE_CAMPUS, TEXTOS_CARTILLA } from '@/config/constantes'
import type { EstadoConteosDeEspecie } from '../lib/conteosDeEspecie'
import type { DatosEspecie } from '../lib/datosDeEspecie'
import { fuentesDeFicha } from '../lib/fuentesDeFicha'
import { AlturasEspecie } from './AlturasEspecie'
import { Co2Especie } from './Co2Especie'
import { ConteosEspecie } from './ConteosEspecie'
import { FotoEspecie } from './FotoEspecie'
import { FuentesEspecie } from './FuentesEspecie'
import { TextoDeEspecie } from './TextoDeEspecie'

interface PropsCartillaEspecie {
  especie: DatosEspecie
  // Los conteos de la especie (de /conteos): de ahí salen los ejemplares y las líneas de vivos y muertos
  conteos?: EstadoConteosDeEspecie
  // Vuelve a pedir solo /conteos
  onReintentarConteos?: () => void
  // El foco va al título al abrir la cartilla
  refTitulo?: Ref<HTMLHeadingElement>
  // Código por ubicación del árbol concreto que se abrió (el `codigo` de la API); sin él, no se muestra
  codigoArbol?: string
}

export function CartillaEspecie({
  especie,
  conteos = { estado: 'cargando' },
  onReintentarConteos,
  refTitulo,
  codigoArbol,
}: PropsCartillaEspecie) {
  const { nombreComun, nombreCientifico, estadisticas, ficha, sinIdentificar } = especie
  // «N árboles (N muertos)» de /conteos; mientras no lleguen (o si fallan) la franja solo dice el campus
  const conteo = conteos.estado === 'listo' ? conteos.conteo : null
  const hayContenido =
    !sinIdentificar &&
    ficha !== null &&
    (Boolean(ficha.historia?.trim()) || ficha.datos_curiosos.some((dato) => dato.trim() !== ''))
  const fuentes = hayContenido ? fuentesDeFicha(ficha.fuente) : []
  return (
    <article
      className="cartilla"
      aria-label={nombreComun ?? nombreCientifico ?? TEXTOS_CARTILLA.sinDato}
    >
      <div className="cartilla__franja">
        <span className="cartilla__codigo">{TEXTOS_CARTILLA.fichaDeEspecie}</span>
        <span className="cartilla__sector">
          {conteo === null
            ? NOMBRE_CAMPUS
            : `${textoArboles(totalDeArboles(conteo), conteo.muertos)} · ${NOMBRE_CAMPUS}`}
        </span>
      </div>
      <FotoEspecie
        foto={especie.foto}
        nombreComun={nombreComun}
        nombreCientifico={nombreCientifico}
      />
      <div className="encabezado-arbol">
        <h2 className="encabezado-arbol__nombre" ref={refTitulo} tabIndex={-1}>
          {nombreComun ?? <SinDato />}
        </h2>
        <p className="encabezado-arbol__cientifico">
          {nombreCientifico ? <em>{nombreCientifico}</em> : <SinDato />}
        </p>
        {codigoArbol?.trim() && <p className="encabezado-arbol__codigo">{codigoArbol.trim()}</p>}
      </div>
      <ConteosEspecie conteos={conteos} onReintentar={onReintentarConteos} />
      <AlturasEspecie altura={estadisticas.altura} />
      <Co2Especie co2={estadisticas.co2} />
      {/* «No identificado» no tiene historia ni datos curiosos: las secciones no existen */}
      {!sinIdentificar && (
        <>
          <TextoDeEspecie titulo={TEXTOS_CARTILLA.historia} texto={ficha?.historia} />
          <TextoDeEspecie
            titulo={TEXTOS_CARTILLA.datosCuriosos}
            lista={ficha?.datos_curiosos ?? []}
          />
        </>
      )}
      <FuentesEspecie fuentes={fuentes} />
    </article>
  )
}
