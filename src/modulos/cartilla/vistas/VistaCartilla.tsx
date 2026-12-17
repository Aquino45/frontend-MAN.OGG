// Pantalla de la cartilla: pide la especie del árbol, muestra sus estados y devuelve el foco al abrir.
import '../estilos.css'
import '../especie.estilos.css'
import { useEffect, useRef } from 'react'
import { EstadoCarga } from '@/compartido/EstadoCarga'
import { EstadoError } from '@/compartido/EstadoError'
import { EstadoVacio } from '@/compartido/EstadoVacio'
import { TEXTOS_CARTILLA } from '@/config/constantes'
import { CartillaEspecie } from '../componentes/CartillaEspecie'
import { useEspecie } from '../hooks/useEspecie'

interface PropsVistaCartilla {
  // Código del árbol que se abrió: de él sale la especie
  codigo: string
  // Vuelve a la lista de árboles del sector
  onVolver: () => void
  // Se abrió desde un árbol concreto (no desde la tarjeta de una especie): entonces se muestra su código
  mostrarCodigo?: boolean
}

export function VistaCartilla({ codigo, onVolver, mostrarCodigo = false }: PropsVistaCartilla) {
  const especie = useEspecie(codigo)
  const refTitulo = useRef<HTMLHeadingElement>(null)
  const listo = especie.estado === 'listo'

  // Al abrir la cartilla, el foco va a su título.
  useEffect(() => {
    if (listo) refTitulo.current?.focus({ preventScroll: true })
  }, [listo, codigo])

  return (
    <section className="vista-cartilla">
      <button
        type="button"
        className="boton boton--secundario vista-cartilla__volver"
        onClick={onVolver}
      >
        {TEXTOS_CARTILLA.volverALista}
      </button>
      {especie.estado === 'cargando' && (
        <EstadoCarga etiqueta={TEXTOS_CARTILLA.cargando} forma="tarjeta" />
      )}
      {especie.estado === 'error' && (
        <EstadoError mensaje={TEXTOS_CARTILLA.error} onReintentar={especie.reintentar} />
      )}
      {especie.estado === 'noEncontrado' && (
        <div role="alert">
          <EstadoVacio mensaje={`${TEXTOS_CARTILLA.noEncontrado} ${codigo}`} />
        </div>
      )}
      {especie.estado === 'listo' && (
        <CartillaEspecie
          especie={especie.especie}
          conteos={especie.conteos}
          onReintentarConteos={especie.reintentarConteos}
          refTitulo={refTitulo}
          codigoArbol={mostrarCodigo ? codigo : undefined}
        />
      )}
    </section>
  )
}
