// Foto de un ejemplar de la especie, la protagonista de la cartilla. Carga primero la miniatura y la foto
// completa la reemplaza al llegar; sin foto, muestra el árbol pixel de la especie y «Foto pendiente».
import { useState } from 'react'
import { SpriteArbol } from '@/compartido/marca/SpriteArbol'
import { TEXTOS_CARTILLA } from '@/config/constantes'
import type { FotoDeEspecie } from '../lib/datosDeEspecie'

interface PropsFotoEspecie {
  foto: FotoDeEspecie | null
  nombreComun: string | null
  nombreCientifico: string | null
}

export function FotoEspecie({ foto, nombreComun, nombreCientifico }: PropsFotoEspecie) {
  const [fotoCompletaLista, setFotoCompletaLista] = useState(false)
  const nombre = nombreComun ?? nombreCientifico ?? ''
  const textoAlternativo = `${TEXTOS_CARTILLA.fotoDeEjemplar} ${nombre}`.trim()
  const fotoPrincipal = foto?.url ?? foto?.miniaturaUrl ?? null
  const conMiniatura = foto?.miniaturaUrl != null && foto.url != null

  return (
    <div className="foto-bloque">
      <div className="foto-arbol">
        {fotoPrincipal !== null ? (
          <>
            {conMiniatura && (
              <img
                className="foto-arbol__imagen"
                src={foto?.miniaturaUrl ?? undefined}
                alt={textoAlternativo}
              />
            )}
            <img
              className={`foto-arbol__imagen foto-arbol__imagen--completa${
                conMiniatura && !fotoCompletaLista ? ' foto-arbol__imagen--pendiente' : ''
              }`}
              src={fotoPrincipal}
              alt={textoAlternativo}
              onLoad={() => setFotoCompletaLista(true)}
            />
          </>
        ) : (
          <div className="foto-arbol__pendiente">
            <SpriteArbol nombreCientifico={nombreCientifico} nombreComun={nombreComun} lado={32} />
            <span className="foto-arbol__pendiente-texto">{TEXTOS_CARTILLA.fotoPendiente}</span>
          </div>
        )}
      </div>
    </div>
  )
}
