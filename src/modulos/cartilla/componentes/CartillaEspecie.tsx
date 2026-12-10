// Cartilla de una especie: nombre, foto, altura, CO₂, historia y datos curiosos. No pide datos: recibe la
// especie ya calculada. No muestra nada específico de un árbol (código, estado, DAP, ubicación…).
import type { Ref } from 'react'
import { SinDato } from '@/compartido/SinDato'
import { NOMBRE_CAMPUS, TEXTOS_CARTILLA } from '@/config/constantes'
import type { DatosEspecie } from '../lib/datosDeEspecie'
import { textoEjemplares } from '../lib/textosCartilla'
import { AlturasEspecie } from './AlturasEspecie'
import { Co2Especie } from './Co2Especie'
import { FotoEspecie } from './FotoEspecie'
import { TextoDeEspecie } from './TextoDeEspecie'

interface PropsCartillaEspecie {
  especie: DatosEspecie
  // El foco va al título al abrir la cartilla
  refTitulo?: Ref<HTMLHeadingElement>
}

// El contrato 0.7.0 no trae la historia de la especie (BE-032 la agrega): por ahora es siempre provisional.
const HISTORIA_DE_LA_API = null

export function CartillaEspecie({ especie, refTitulo }: PropsCartillaEspecie) {
  const { nombreComun, nombreCientifico, estadisticas, ficha } = especie
  const datoCurioso = ficha?.dato_curioso?.trim() || null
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
      <TextoDeEspecie titulo={TEXTOS_CARTILLA.historia} texto={HISTORIA_DE_LA_API} fuente={null} />
      <TextoDeEspecie
        titulo={TEXTOS_CARTILLA.datosCuriosos}
        texto={datoCurioso}
        fuente={datoCurioso === null ? null : (ficha?.fuente ?? null)}
      />
    </article>
  )
}
