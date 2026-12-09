// Cartilla de una especie: nombre, foto, altura, CO₂, historia y datos curiosos (de la ficha de la API). No pide datos: recibe la
// especie ya calculada. No muestra nada específico de un árbol (código, estado, DAP, ubicación…).
import type { Ref } from 'react'
import { SinDato } from '@/compartido/SinDato'
import { NOMBRE_CAMPUS, TEXTOS_CARTILLA } from '@/config/constantes'
import type { DatosEspecie } from '../lib/datosDeEspecie'
import { fuentesDeFicha } from '../lib/fuentesDeFicha'
import { textoEjemplares } from '../lib/textosCartilla'
import { AlturasEspecie } from './AlturasEspecie'
import { Co2Especie } from './Co2Especie'
import { FotoEspecie } from './FotoEspecie'
import { FuentesEspecie } from './FuentesEspecie'
import { TextoDeEspecie } from './TextoDeEspecie'

interface PropsCartillaEspecie {
  especie: DatosEspecie
  // El foco va al título al abrir la cartilla
  refTitulo?: Ref<HTMLHeadingElement>
}

export function CartillaEspecie({ especie, refTitulo }: PropsCartillaEspecie) {
  const { nombreComun, nombreCientifico, estadisticas, ficha, sinIdentificar } = especie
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
          {textoEjemplares(estadisticas.ejemplares)} · {NOMBRE_CAMPUS}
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
      </div>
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
