// `/arbol/<código>`, a donde lleva el QR de la placa: busca el sector del árbol y abre su ficha
// en el mapa.
import { Navigate, useParams } from 'react-router'
import { EstadoCarga } from '@/compartido/EstadoCarga'
import { EstadoError } from '@/compartido/EstadoError'
import { EstadoVacio } from '@/compartido/EstadoVacio'
import { RUTAS, TEXTOS_CARTILLA } from '@/config/constantes'
import { useArbol } from '@/modulos/cartilla'
import { escribirSeleccion } from '../lib/seleccionUrl'

export function VistaFichaArbol() {
  const { codigo = '' } = useParams()
  const ficha = useArbol(codigo)

  if (ficha.estado === 'cargando') {
    return <EstadoCarga etiqueta={TEXTOS_CARTILLA.cargando} forma="tarjeta" />
  }
  if (ficha.estado === 'error') {
    return <EstadoError mensaje={TEXTOS_CARTILLA.error} onReintentar={ficha.reintentar} />
  }
  if (ficha.estado === 'noEncontrado') {
    return (
      <div role="alert">
        <EstadoVacio mensaje={`${TEXTOS_CARTILLA.noEncontrado} ${codigo}`} />
      </div>
    )
  }
  const search = escribirSeleccion({ sectorId: ficha.arbol.sector, arbolCodigo: codigo })
  return <Navigate replace to={{ pathname: RUTAS.mapa, search }} />
}
