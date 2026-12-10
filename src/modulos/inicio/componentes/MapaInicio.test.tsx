import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { describe, expect, it } from 'vitest'
import { PARAMETROS_URL, RUTAS, TEXTOS_MAPA } from '@/config/constantes'
import { conteoDeSector } from '@/compartido/conteos'
import { conteosMock, sectoresMock } from '@/mocks'
import { lineasDeConteoSector, nombreAccesibleSector, variableSolidaDeSector } from '@/modulos/mapa'
import { MapaInicio } from './MapaInicio'

function Ubicacion() {
  const { pathname, search } = useLocation()
  return <p data-testid="ubicacion">{pathname + search}</p>
}

const FILAS = conteosMock.filas
const conteoDe = (id: number) => conteoDeSector(FILAS, id)

function verMapa(filasConteos: typeof FILAS | null = FILAS) {
  return render(
    <MemoryRouter>
      <MapaInicio sectores={sectoresMock.features} filasConteos={filasConteos} />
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
      const enlace = screen.getByRole('link', {
        name: nombreAccesibleSector(sector.properties, conteoDe(sector.properties.id)),
      })
      expect(enlace).toHaveAttribute(
        'href',
        `${RUTAS.mapa}?${PARAMETROS_URL.sector}=${sector.properties.id}`,
      )
    }
  })

  it('muestra el nombre de cada sector y su total = vivos + muertos de /conteos, no el de /sectores', () => {
    const { container } = verMapa()
    const textos = [...container.querySelectorAll('.inicio-sector__texto')]
    sectoresMock.features.forEach(({ properties }, indice) => {
      expect(textos[indice]).toHaveTextContent(properties.nombre)
      for (const linea of lineasDeConteoSector(conteoDe(properties.id))) {
        expect(textos[indice]).toHaveTextContent(linea, { normalizeWhitespace: true })
      }
    })
    expect(textos[0]).toHaveTextContent('8 árboles')
    expect(textos[0]).not.toHaveTextContent('118')
    expect(container.textContent).not.toMatch(/ejemplo|ubicar/i)
  })

  it('«N árboles» y «(N muertos)» van en líneas separadas, la segunda más pequeña y solo si hay muertos', () => {
    const { container } = verMapa()
    const lineas = (indice: number) =>
      [...container.querySelectorAll('.inicio-sector__texto')[indice].querySelectorAll('tspan')]
        .slice(1)
        .map((linea) => [linea.getAttribute('class'), linea.textContent])
    expect(lineas(0)).toEqual([
      ['inicio-sector__conteo', '8 árboles'],
      ['inicio-sector__muertos', '(4 muertos)'],
    ])
    expect(lineas(2)).toEqual([
      ['inicio-sector__conteo', '7 árboles'],
      ['inicio-sector__muertos', '(5 muertos)'],
    ])
    expect(lineas(1)).toEqual([['inicio-sector__conteo', TEXTOS_MAPA.sinArboles]])
  })

  it('sin conteos (cargando o con error) cada sector muestra solo su nombre, sin números', () => {
    const { container } = verMapa(null)
    const textos = [...container.querySelectorAll('.inicio-sector__texto')]
    sectoresMock.features.forEach(({ properties }, indice) => {
      expect(textos[indice].textContent).toBe(properties.nombre)
    })
    expect(container.querySelectorAll('.inicio-sector__conteo')).toHaveLength(0)
    for (const sector of sectoresMock.features) {
      expect(
        screen.getByRole('link', { name: nombreAccesibleSector(sector.properties, null) }),
      ).toBeInTheDocument()
    }
    expect(screen.getAllByRole('link')).toHaveLength(sectoresMock.features.length)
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
    fireEvent.click(
      screen.getByRole('link', { name: nombreAccesibleSector(sector, conteoDe(sector.id)) }),
    )
    expect(screen.getByTestId('ubicacion')).toHaveTextContent(
      `${RUTAS.mapa}?${PARAMETROS_URL.sector}=${sector.id}`,
    )
  })
})

describe('MapaInicio: un color por sector', () => {
  it('cada sector lleva su token en la forma y en el rótulo, y no se repite', () => {
    const { container } = verMapa()
    const color = (selector: string) =>
      [...container.querySelectorAll<SVGElement>(selector)].map((nodo) =>
        nodo.style.getPropertyValue('--sector-solido'),
      )
    const esperados = sectoresMock.features.map(({ properties }) =>
      variableSolidaDeSector(properties.id),
    )
    expect(color('.inicio-sector')).toEqual(esperados)
    expect(color('.inicio-sector__texto')).toEqual(esperados)
    expect(new Set(esperados).size).toBe(sectoresMock.features.length)
  })

  it('el color no es lo único: el nombre accesible y el rótulo siguen diciendo el sector', () => {
    const { container } = verMapa()
    for (const { properties } of sectoresMock.features) {
      expect(
        screen.getByRole('link', { name: new RegExp(`^${properties.nombre}\\b`) }),
      ).toBeInTheDocument()
      expect(container.querySelector('.inicio-mapa__textos')).toHaveTextContent(properties.nombre)
    }
  })
})
