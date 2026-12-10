import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { TEXTOS_ESTADOS } from '@/config/constantes'
import { LimiteDeError } from './LimiteDeError'

function Rota(): never {
  throw new Error('fallo de prueba')
}

describe('LimiteDeError', () => {
  afterEach(() => vi.restoreAllMocks())

  it('si todo va bien muestra lo de adentro', () => {
    render(<LimiteDeError>contenido</LimiteDeError>)
    expect(screen.getByText('contenido')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('si algo lanza al dibujarse, muestra el estado de error en vez de quedar en blanco', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const reintentar = vi.fn()
    render(
      <LimiteDeError alReintentar={reintentar}>
        <Rota />
      </LimiteDeError>,
    )
    expect(screen.getByRole('alert')).toHaveTextContent(TEXTOS_ESTADOS.errorDePagina)
    fireEvent.click(screen.getByRole('button', { name: TEXTOS_ESTADOS.reintentar }))
    expect(reintentar).toHaveBeenCalledTimes(1)
  })
})
