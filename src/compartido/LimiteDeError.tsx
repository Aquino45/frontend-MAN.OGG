// El límite de error: si algo lanza al dibujarse, muestra el estado de error en vez de dejar la página en blanco.
// «Reintentar» recarga la página (también recupera un trozo de código que no llegó a descargarse).
import { Component, type ReactNode } from 'react'
import { TEXTOS_ESTADOS } from '@/config/constantes'
import { EstadoError } from './EstadoError'

interface PropsLimiteDeError {
  children: ReactNode
  alReintentar?: () => void
}

const recargarLaPagina = () => window.location.reload()

export class LimiteDeError extends Component<PropsLimiteDeError, { fallo: boolean }> {
  state = { fallo: false }

  static getDerivedStateFromError() {
    return { fallo: true }
  }

  render() {
    if (!this.state.fallo) return this.props.children
    return (
      <EstadoError
        mensaje={TEXTOS_ESTADOS.errorDePagina}
        onReintentar={this.props.alReintentar ?? recargarLaPagina}
      />
    )
  }
}
