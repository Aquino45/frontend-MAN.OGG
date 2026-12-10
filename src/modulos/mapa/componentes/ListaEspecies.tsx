// La lista de especies del sector abierto: una tarjeta por especie, de más a menos ejemplares (la sin identificar al final). Elegir
// una la resalta en el mapa y abre su cartilla (lo decide quien la usa); el cambio se anuncia en una
// región de estado. No pide datos.
import { useState } from 'react'
import { TEXTOS_ESPECIE } from '@/config/constantes'
import { nombreDeEspecie, type EspecieDelSector } from '../lib/especiesDeSector'
import { anuncioDeEspecie } from '../lib/textosEspecie'
import { TarjetaEspecie } from './TarjetaEspecie'

interface PropsListaEspecies {
  especies: readonly EspecieDelSector[]
  claveSeleccionada: string | null
  onElegir: (especie: EspecieDelSector) => void
}

export function ListaEspecies({ especies, claveSeleccionada, onElegir }: PropsListaEspecies) {
  // Solo se anuncia lo que la persona hace: al abrir el sector el aviso está vacío
  const [anuncio, setAnuncio] = useState('')
  if (especies.length === 0) return null
  const elegir = (especie: EspecieDelSector) => {
    const eraLaElegida = especie.clave === claveSeleccionada
    setAnuncio(
      eraLaElegida
        ? anuncioDeEspecie(null, 0)
        : anuncioDeEspecie(nombreDeEspecie(especie), especie.conteo.vivosPublicados),
    )
    onElegir(especie)
  }
  return (
    <>
      <ul className="panel-sector__lista" aria-label={TEXTOS_ESPECIE.grupo}>
        {especies.map((especie) => (
          <li key={especie.clave}>
            <TarjetaEspecie
              especie={especie}
              elegida={especie.clave === claveSeleccionada}
              onElegir={elegir}
            />
          </li>
        ))}
      </ul>
      <p className="solo-lectores" role="status">
        {anuncio}
      </p>
    </>
  )
}
