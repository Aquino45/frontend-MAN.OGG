import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { describe, expect, it } from 'vitest'
import { PARAMETROS_URL, RUTAS, TEXTOS_MAPA } from '@/config/constantes'
import { sectoresMock } from '@/mocks'
import { nombreAccesibleSector, textoTotalArboles } from '@/modulos/mapa'
import { MapaInicio } from './MapaInicio'

function Ubicacion() {
  const { pathname, search } = useLocation()
  return <p data-testid="ubicacion">{pathname + search}</p>
}

function verMapa() {
  return render(
    <MemoryRouter>
      <MapaInicio sectores={sectoresMock.features} />
      <Ubicacion />
    </MemoryRouter>,
  )
}

describe('MapaInicio', () => {
  it('dibuja un enlace por sector, hacia el mapa con su id en la consulta', () => {
    verMapa()
    const enlaces = screen.getAllByRole('link')
    expect(enlaces).toHaveLength(sectoresMock.features.length)
    for (const sector of sectoresMock.features) {
      const enlace = screen.getByRole('link', { name: nombreAccesibleSector(sector.properties) })
      expect(enlace).toHaveAttribute(
        'href',
        `${RUTAS.mapa}?${PARAMETROS_URL.sector}=${sector.properties.id}`,
      )
    }
  })

  it('muestra el nombre de cada sector y su total de árboles, que dice la API', () => {
    const { container } = verMapa()
    const textos = [...container.querySelectorAll('.inicio-sector__texto')]
    sectoresMock.features.forEach(({ properties }, indice) => {
      expect(textos[indice]).toHaveTextContent(properties.nombre)
      expect(textos[indice]).toHaveTextContent(textoTotalArboles(properties.total_arboles))
    })
    expect(container.textContent).not.toMatch(/ejemplo/i)
  })

  it('los sectores con límites provisionales van marcados para el punteado', () => {
    const { container } = verMapa()
    const sectores = container.querySelectorAll('.inicio-sector')
    sectoresMock.features.forEach((sector, indice) => {
      expect(sectores[indice].classList.contains('inicio-sector--provisional')).toBe(
        sector.properties.provisional,
      )
    })
  })

  it('los textos del mapa van en una capa decorativa sobre las formas y el mapa tiene nombre', () => {
    const { container } = verMapa()
    expect(screen.getByRole('group', { name: TEXTOS_MAPA.tituloRegion })).toBeInTheDocument()
    const capa = container.querySelector('.inicio-mapa__textos')
    expect(capa).toHaveAttribute('aria-hidden', 'true')
    expect(capa?.querySelectorAll('.inicio-sector__texto')).toHaveLength(
      sectoresMock.features.length,
    )
    // La capa de textos va después de todos los sectores, para que ninguno la tape
    expect(container.querySelector('svg')?.lastElementChild).toBe(capa)
  })

  it('al pulsar un sector navega a /mapa?sector=<id>', () => {
    verMapa()
    const sector = sectoresMock.features[2].properties
    fireEvent.click(screen.getByRole('link', { name: nombreAccesibleSector(sector) }))
    expect(screen.getByTestId('ubicacion')).toHaveTextContent(
      `${RUTAS.mapa}?${PARAMETROS_URL.sector}=${sector.id}`,
    )
  })
})
