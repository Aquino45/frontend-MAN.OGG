// Una tarjeta de la lista: una especie en un sector, con sus ejemplares (vivos) y, aparte, sus muertos. No es un
// enlace y no lleva códigos de árbol: la información es por especie y sector.
import { memo } from 'react'
import { SpriteArbol } from '@/compartido/marca/SpriteArbol'
import { SinDato } from '@/compartido/SinDato'
import { textoMuertos } from '@/compartido/textosConteos'
import { TEXTOS_EXPLORAR } from '@/config/constantes'
import type { EspecieDeSector } from '../lib/especiesDeSector'

interface PropsTarjetaEspecie {
  especie: EspecieDeSector
}

function TarjetaEspecieSinMemo({ especie }: PropsTarjetaEspecie) {
  const unidad = especie.cantidad === 1 ? TEXTOS_EXPLORAR.ejemplar : TEXTOS_EXPLORAR.ejemplares
  return (
    <article className="explorar-especie">
      <span className="explorar-especie__miniatura">
        <SpriteArbol
          nombreCientifico={especie.nombreCientifico}
          nombreComun={especie.nombreComun}
        />
      </span>
      <span className="explorar-especie__cuerpo">
        <span className="explorar-especie__nombre">{especie.nombreComun ?? <SinDato />}</span>
        <em className="explorar-especie__cientifico">{especie.nombreCientifico ?? <SinDato />}</em>
        <span className="explorar-especie__sector">{especie.nombreSector}</span>
        <span className="explorar-especie__cantidad">
          {especie.cantidad} {unidad}
        </span>
        {especie.muertos > 0 && (
          <span className="explorar-especie__muertos">{textoMuertos(especie.muertos)}</span>
        )}
      </span>
    </article>
  )
}

// Con la búsqueda no se vuelven a dibujar las tarjetas que no cambian
export const TarjetaEspecie = memo(TarjetaEspecieSinMemo)
