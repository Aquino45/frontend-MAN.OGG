import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TEXTOS_ESPECIE, TEXTOS_PANEL } from '@/config/constantes'
import type { EspecieDelSector } from '../lib/especiesDeSector'
import { TarjetaEspecie } from './TarjetaEspecie'

const MOLLE: EspecieDelSector = {
  clave: 'schinus molle',
  nombreComun: 'Molle',
  nombreCientifico: 'Schinus molle',
  cantidad: 3,
  codigoRepresentativo: 'S03-001',
}

function ver(especie: EspecieDelSector = MOLLE, elegida = false, onElegir = vi.fn()) {
  const vista = render(<TarjetaEspecie especie={especie} elegida={elegida} onElegir={onElegir} />)
  return { ...vista, onElegir, boton: screen.getByRole('button') }
}

describe('TarjetaEspecie', () => {
  it('muestra el sprite, el nombre común, el científico y los ejemplares', () => {
    const { container, boton } = ver()
    expect(within(boton).getByText('Molle')).toHaveClass('tarjeta-especie__nombre')
    expect(within(boton).getByText('Schinus molle')).toHaveClass('tarjeta-especie__cientifico')
    expect(within(boton).getByText('3 ejemplares')).toBeInTheDocument()
    expect(container.querySelector('.sprite-arbol')).toHaveAttribute('data-especie', 'molle')
  })

  it('nunca muestra el código de un árbol ni su estado', () => {
    const { boton } = ver()
    expect(boton).not.toHaveTextContent('S03-001')
    expect(boton).not.toHaveTextContent('Sin ubicación')
    expect(boton.getAttribute('data-codigo')).toBeNull()
  })

  it('una especie sin sprite propio usa el genérico', () => {
    const { container } = ver({
      ...MOLLE,
      nombreComun: 'Eucalipto',
      nombreCientifico: 'Eucalyptus',
    })
    expect(container.querySelector('.sprite-arbol')).toHaveAttribute('data-especie', 'generico')
  })

  it('un solo ejemplar dice «1 ejemplar»', () => {
    ver({ ...MOLLE, cantidad: 1 })
    expect(screen.getByText('1 ejemplar')).toBeInTheDocument()
  })

  it('sin nombre común o sin científico dice «Sin dato»', () => {
    ver({ ...MOLLE, nombreComun: null })
    expect(screen.getByText(TEXTOS_PANEL.sinDatoNombre)).toBeInTheDocument()
  })

  it('es un botón con aria-pressed: false si no está elegida y true si lo está', () => {
    const { boton, unmount } = ver()
    expect(boton).toHaveAttribute('aria-pressed', 'false')
    unmount()
    ver(MOLLE, true)
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
  })

  it('la elegida lo dice con texto, ✓ y estrella, y una clase de borde (no solo color)', () => {
    const { boton } = ver(MOLLE, true)
    expect(boton).toHaveClass('tarjeta-especie--elegida')
    expect(boton).toHaveTextContent(TEXTOS_ESPECIE.seleccionada)
    expect(boton.querySelector('.tarjeta-especie__marca')).toHaveTextContent('✓')
    expect(boton.querySelector('.mapa-fila__estrella, .tarjeta-especie__estrella')).not.toBeNull()
  })

  it('una no elegida no lleva la marca', () => {
    const { boton } = ver()
    expect(boton).not.toHaveClass('tarjeta-especie--elegida')
    expect(boton).not.toHaveTextContent(TEXTOS_ESPECIE.seleccionada)
  })

  it('al pulsarla avisa la especie', () => {
    const { boton, onElegir } = ver()
    fireEvent.click(boton)
    expect(onElegir).toHaveBeenCalledWith(MOLLE)
  })

  it('guarda su clave de especie para devolverle el foco', () => {
    const { boton } = ver()
    expect(boton).toHaveAttribute('data-especie', 'schinus molle')
  })
})
