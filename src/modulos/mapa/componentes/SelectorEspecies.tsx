// Selector de especies del sector abierto: un botón por especie, con su conteo. Elegir una resalta todos sus
// árboles en el mapa; elegir otra mueve el resaltado y pulsar la misma lo quita. No pide datos.
// La elegida se marca con aria-pressed, un ✓ y un borde grueso (no depende solo del color), y el cambio se
// anuncia en una región de estado.
import { useState } from 'react'
import { TEXTOS_ESPECIE } from '@/config/constantes'
import { nombreDeEspecie, type EspecieDelSector } from '../lib/especiesDeSector'
import { anuncioDeEspecie, etiquetaDeEspecie } from '../lib/textosEspecie'

interface PropsSelectorEspecies {
  especies: readonly EspecieDelSector[]
  claveSeleccionada: string | null
  onSeleccionar: (clave: string | null) => void
}

export function SelectorEspecies({
  especies,
  claveSeleccionada,
  onSeleccionar,
}: PropsSelectorEspecies) {
  // Solo se anuncia lo que la persona hace: al abrir el sector el aviso está vacío
  const [anuncio, setAnuncio] = useState('')
  if (especies.length === 0) return null
  const elegir = (especie: EspecieDelSector, estabaElegida: boolean) => {
    setAnuncio(
      estabaElegida
        ? anuncioDeEspecie(null, 0)
        : anuncioDeEspecie(nombreDeEspecie(especie), especie.cantidad),
    )
    onSeleccionar(estabaElegida ? null : especie.clave)
  }
  return (
    <div className="selector-especies">
      <div className="selector-especies__grupo" role="group" aria-label={TEXTOS_ESPECIE.grupo}>
        <span className="selector-especies__titulo" aria-hidden="true">
          {TEXTOS_ESPECIE.grupo}
        </span>
        <div className="selector-especies__botones">
          {especies.map((especie) => {
            const esLaElegida = especie.clave === claveSeleccionada
            return (
              <button
                key={especie.clave}
                type="button"
                className={`selector-especies__boton${esLaElegida ? ' selector-especies__boton--elegida' : ''}`}
                aria-pressed={esLaElegida}
                onClick={() => elegir(especie, esLaElegida)}
              >
                {esLaElegida && (
                  <span className="selector-especies__marca" aria-hidden="true">
                    ✓
                  </span>
                )}
                {etiquetaDeEspecie(nombreDeEspecie(especie), especie.cantidad)}
              </button>
            )
          })}
        </div>
      </div>
      <p className="solo-lectores" role="status">
        {anuncio}
      </p>
    </div>
  )
}
