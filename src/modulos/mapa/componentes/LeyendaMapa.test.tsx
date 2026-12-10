import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TEXTOS_ESPECIE, TEXTOS_MAPA } from '@/config/constantes'
import { arbolesSector1Mock, sectoresMock } from '@/mocks'
import { variableColorDeSector } from '../lib/colorSector'
import { LeyendaMapa } from './LeyendaMapa'
import { MapaSectores } from './MapaSectores'

const SECTORES = sectoresMock.features

function mapa(
  arboles = arbolesSector1Mock.features,
  sectorSeleccionado: number | null = 1,
  claveEspecie: string | null = null,
) {
  return (
    <MapaSectores
      sectores={SECTORES}
      sectorResaltado={null}
      sectorSeleccionado={sectorSeleccionado}
      formasGlifos={['copaRedonda']}
      onResaltar={() => {}}
      onSeleccionar={() => {}}
      arboles={arboles}
      claveEspecie={claveEspecie}
    />
  )
}

describe('LeyendaMapa', () => {
  it('sin provisionales ni especie elegida no dibuja nada', () => {
    const { container } = render(
      <LeyendaMapa hayProvisionales={false} hayEspecieResaltada={false} />,
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('explica la estrella cuando hay una especie elegida', () => {
    render(<LeyendaMapa hayProvisionales={false} hayEspecieResaltada />)
    expect(screen.getByText(TEXTOS_ESPECIE.leyenda)).toBeInTheDocument()
    expect(screen.queryByText(TEXTOS_MAPA.limitesProvisionales)).not.toBeInTheDocument()
  })

  it('con ambas muestra las dos notas', () => {
    render(<LeyendaMapa hayProvisionales hayEspecieResaltada />)
    expect(screen.getByText(TEXTOS_ESPECIE.leyenda)).toBeInTheDocument()
    expect(screen.getByText(TEXTOS_MAPA.limitesProvisionales)).toBeInTheDocument()
  })
})

describe('LeyendaMapa: sectores', () => {
  const LISTA = [
    { id: 1, nombre: 'Sector 1', provisional: false },
    { id: 2, nombre: 'Sector 2', provisional: true },
  ]

  it('lista cada sector con su nombre y su color', () => {
    render(<LeyendaMapa sectores={LISTA} hayProvisionales={false} hayEspecieResaltada={false} />)
    const lista = screen.getByRole('group', { name: TEXTOS_MAPA.leyendaSectores })
    const items = [...lista.querySelectorAll('.leyenda-sectores__item')]
    expect(items.map((item) => item.textContent)).toEqual(['Sector 1', 'Sector 2'])
    LISTA.forEach((sector, i) => {
      const muestra = items[i].querySelector('.leyenda-mapa__color') as HTMLElement
      expect(muestra.style.getPropertyValue('--color-sector')).toBe(
        variableColorDeSector(sector.id),
      )
    })
  })

  it('el color sale del id: el mismo sector conserva el suyo aunque cambie el orden', () => {
    render(
      <LeyendaMapa
        sectores={[...LISTA].reverse()}
        hayProvisionales={false}
        hayEspecieResaltada={false}
      />,
    )
    const muestras = [...document.querySelectorAll<HTMLElement>('.leyenda-mapa__color')]
    expect(muestras.map((m) => m.style.getPropertyValue('--color-sector'))).toEqual([
      variableColorDeSector(2),
      variableColorDeSector(1),
    ])
  })

  it('la muestra de un sector provisional lleva su marca de punteado', () => {
    render(<LeyendaMapa sectores={LISTA} hayProvisionales hayEspecieResaltada={false} />)
    const muestras = document.querySelectorAll('.leyenda-mapa__color')
    expect(muestras[0]).not.toHaveClass('leyenda-mapa__color--provisional')
    expect(muestras[1]).toHaveClass('leyenda-mapa__color--provisional')
  })

  it('el mapa ilustrado la dibuja con los 5 sectores', () => {
    render(mapa(arbolesSector1Mock.features, null))
    const lista = screen.getByRole('group', { name: TEXTOS_MAPA.leyendaSectores })
    expect(lista.querySelectorAll('.leyenda-sectores__item')).toHaveLength(SECTORES.length)
  })
})

describe('leyenda dentro del mapa', () => {
  it('la estrella se explica cuando hay una especie elegida', () => {
    render(mapa(arbolesSector1Mock.features, 1, 'prosopis pallida'))
    expect(screen.getByText(TEXTOS_ESPECIE.leyenda)).toBeInTheDocument()
  })

  it('no se explica sin especie elegida, ni con el mapa completo, ni por un destacado de la API', () => {
    const { rerender } = render(mapa(arbolesSector1Mock.features, null, 'prosopis pallida'))
    expect(arbolesSector1Mock.features.some((arbol) => arbol.properties.destacado)).toBe(true)
    // Mapa completo: ningún sector abierto, ninguna especie en juego
    expect(screen.queryByText(TEXTOS_ESPECIE.leyenda)).not.toBeInTheDocument()
    rerender(mapa(arbolesSector1Mock.features, 1, null))
    expect(screen.queryByText(TEXTOS_ESPECIE.leyenda)).not.toBeInTheDocument()
  })
})
