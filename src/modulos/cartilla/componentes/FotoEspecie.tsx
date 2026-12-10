// Foto de un ejemplar de la especie, la protagonista de la cartilla. Carga primero la miniatura y la foto
// completa la reemplaza al llegar. Si una falla queda la otra; sin ninguna, el árbol pixel y «Foto pendiente».
import { useState, type SyntheticEvent } from 'react'
import { SpriteArbol } from '@/compartido/marca/SpriteArbol'
import { TEXTOS_CARTILLA } from '@/config/constantes'
import type { FotoDeEspecie } from '../lib/datosDeEspecie'

interface PropsFotoEspecie {
  foto: FotoDeEspecie | null
  nombreComun: string | null
  nombreCientifico: string | null
}

export function FotoEspecie({ foto, nombreComun, nombreCientifico }: PropsFotoEspecie) {
  // Lo ya cargado y lo fallido se recuerda por URL: al cambiar de foto no se arrastra nada
  const [cargadas, setCargadas] = useState<Record<string, { apaisada: boolean }>>({})
  const [fallidas, setFallidas] = useState<readonly string[]>([])

  const nombre = nombreComun ?? nombreCientifico ?? ''
  const textoAlternativo = `${TEXTOS_CARTILLA.fotoDeEjemplar} ${nombre}`.trim()
  const disponible = (url: string | null | undefined) =>
    url != null && !fallidas.includes(url) ? url : null
  const completa = disponible(foto?.url)
  const miniatura = disponible(foto?.miniaturaUrl)
  const principal = completa ?? miniatura
  const provisional = completa !== null ? miniatura : null

  const imagen = (url: string, alt: string, clase: string) => (
    <img
      className={`foto-arbol__imagen${clase}${
        cargadas[url]?.apaisada ? ' foto-arbol__imagen--apaisada' : ''
      }`}
      src={url}
      alt={alt}
      loading="lazy"
      decoding="async"
      onLoad={(evento: SyntheticEvent<HTMLImageElement>) => {
        const { naturalWidth, naturalHeight } = evento.currentTarget
        setCargadas((previas) => ({
          ...previas,
          [url]: { apaisada: naturalWidth > naturalHeight },
        }))
      }}
      onError={() => setFallidas((previas) => [...previas, url])}
    />
  )

  const pendiente = provisional !== null && principal !== null && cargadas[principal] === undefined

  return (
    <div className="foto-bloque">
      <div className="foto-arbol">
        {principal !== null ? (
          <>
            {/* Es la misma foto en chico: el texto alternativo lo lleva solo la principal */}
            {provisional !== null && imagen(provisional, '', '')}
            {imagen(
              principal,
              textoAlternativo,
              ` foto-arbol__imagen--completa${pendiente ? ' foto-arbol__imagen--pendiente' : ''}`,
            )}
          </>
        ) : (
          <div className="foto-arbol__pendiente">
            <SpriteArbol nombreCientifico={nombreCientifico} nombreComun={nombreComun} lado={32} />
            <span className="foto-arbol__pendiente-texto">{TEXTOS_CARTILLA.fotoPendiente}</span>
          </div>
        )}
      </div>
      {principal !== null && <p className="foto-bloque__credito">{TEXTOS_CARTILLA.creditoFoto}</p>}
    </div>
  )
}
