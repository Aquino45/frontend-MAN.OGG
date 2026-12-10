// La tarjeta de una especie en el panel del sector: su sprite pixel, el nombre común, el científico y
// cuántos ejemplares hay. No muestra códigos ni estados de árboles. Es un botón con aria-pressed; la
// elegida se ve distinta con borde grueso, ✓ y texto (no solo con color).
import { SinDato } from '@/compartido/SinDato'
import { SpriteArbol } from '@/compartido/marca/SpriteArbol'
import { TEXTOS_ESPECIE, TEXTOS_PANEL } from '@/config/constantes'
import type { EspecieDelSector } from '../lib/especiesDeSector'
import { textoMuertos } from '@/compartido/textosConteos'
import { textoEjemplares } from '../lib/textosEspecie'
import { IconoEstrella } from './IconoEstrella'

interface PropsTarjetaEspecie {
  especie: EspecieDelSector
  elegida: boolean
  onElegir: (especie: EspecieDelSector) => void
}

export function TarjetaEspecie({ especie, elegida, onElegir }: PropsTarjetaEspecie) {
  const { clave, nombreComun, nombreCientifico, cantidad, muertos, codigoRepresentativo } = especie
  const contenido = (
    <>
      <span className="tarjeta-especie__miniatura" aria-hidden="true">
        <SpriteArbol nombreCientifico={nombreCientifico} nombreComun={nombreComun} lado={32} />
      </span>
      <span className="tarjeta-especie__texto">
        <span className="tarjeta-especie__nombre">{nombreComun ?? TEXTOS_PANEL.sinDatoNombre}</span>
        <span className="tarjeta-especie__cientifico">{nombreCientifico ?? <SinDato />}</span>
        <span className="tarjeta-especie__ejemplares">{textoEjemplares(cantidad)}</span>
        {muertos > 0 && <span className="tarjeta-especie__muertos">{textoMuertos(muertos)}</span>}
        {codigoRepresentativo === null && (
          <span className="tarjeta-especie__aviso">{TEXTOS_ESPECIE.sinArbolesEnElMapa}</span>
        )}
        {elegida && (
          <span className="tarjeta-especie__seleccion">
            <span className="tarjeta-especie__marca" aria-hidden="true">
              ✓
            </span>
            <IconoEstrella className="tarjeta-especie__estrella" />
            <span className="tarjeta-especie__etiqueta">{TEXTOS_ESPECIE.seleccionada}</span>
          </span>
        )}
      </span>
    </>
  )
  // Sin ningún árbol publicado no hay cartilla que abrir: es una tarjeta con sus conteos, sin botón
  if (codigoRepresentativo === null) {
    return (
      <div className="tarjeta-especie tarjeta-especie--sin-mapa" data-especie={clave}>
        {contenido}
      </div>
    )
  }
  return (
    <button
      type="button"
      className={`tarjeta-especie elevable${elegida ? ' tarjeta-especie--elegida' : ''}`}
      data-especie={clave}
      aria-pressed={elegida}
      onClick={() => onElegir(especie)}
    >
      {contenido}
    </button>
  )
}
