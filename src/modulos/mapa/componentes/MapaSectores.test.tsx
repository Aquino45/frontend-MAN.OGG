import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import type { SectorFeature } from '@/api/cliente'
import { TEXTOS_MAPA } from '@/config/constantes'
import { conteosMock, sectoresMock } from '@/mocks'
import { variableColorDeSector } from '../lib/colorSector'
import { MapaSectores } from './MapaSectores'

const SECTORES = sectoresMock.features
// El total sale de /conteos (8 = 4 vivos + 4 muertos), no de los 118 de /sectores
const NOMBRE_SECTOR_1 = 'Sector 1, 8 árboles (4 muertos)'

// Envuelve el mapa con el mismo estado que le da la vista.
function MapaConEstado({
  sectores = SECTORES,
  alSeleccionar = () => {},
  filasConteos = conteosMock.filas,
}: {
  sectores?: readonly SectorFeature[]
  alSeleccionar?: (sectorId: number) => void
  filasConteos?: typeof conteosMock.filas | null
}) {
  const [resaltado, setResaltado] = useState<number | null>(null)
  const [seleccionado, setSeleccionado] = useState<number | null>(null)
  return (
    <MapaSectores
      sectores={sectores}
      filasConteos={filasConteos}
      sectorResaltado={resaltado}
      sectorSeleccionado={seleccionado}
      formasGlifos={['copaRedonda', 'palma']}
      onResaltar={setResaltado}
      onSeleccionar={(sectorId) => {
        setSeleccionado(sectorId)
        alSeleccionar(sectorId)
      }}
    />
  )
}

const grupoDe = (forma: HTMLElement) => forma.closest('g.sector') as Element
const gruposAtenuados = (contenedor: HTMLElement) =>
  contenedor.querySelectorAll('.mapa-sectores__svg--con-activo .sector:not(.sector--activo)')

describe('MapaSectores: color por sector', () => {
  it('cada sector lleva su color, que sale de su id', () => {
    const { container } = render(<MapaConEstado />)
    for (const sector of SECTORES) {
      const grupo = container.querySelector<SVGGElement>(`g.sector[data-sector="${sector.id}"]`)
      expect(grupo?.style.getPropertyValue('--color-sector')).toBe(variableColorDeSector(sector.id))
    }
  })

  it('los 5 sectores tienen 5 colores distintos', () => {
    const { container } = render(<MapaConEstado />)
    const colores = [...container.querySelectorAll<SVGGElement>('g.sector')].map((grupo) =>
      grupo.style.getPropertyValue('--color-sector'),
    )
    expect(new Set(colores).size).toBe(SECTORES.length)
  })
})

describe('MapaSectores: nombre accesible con /conteos', () => {
  it('cada sector dice «N árboles (N muertos)» de /conteos; los sin árboles lo dicen con palabras', () => {
    render(<MapaConEstado />)
    expect(
      screen.getByRole('button', { name: /^Sector 3, 7 árboles \(5 muertos\)/ }),
    ).toBeInTheDocument()
    expect(
      screen.getAllByRole('button', { name: new RegExp(TEXTOS_MAPA.sinArboles) }),
    ).toHaveLength(3)
    expect(screen.queryByRole('button', { name: /118|ubicar/ })).toBeNull()
  })

  it('sin conteos (cargando o con error) el nombre accesible es solo el nombre, sin número', () => {
    render(<MapaConEstado filasConteos={null} />)
    for (const sector of SECTORES) {
      const nombre = screen.getByRole('button', {
        name: new RegExp(`^${sector.properties.nombre}(,|$)`),
      })
      expect(nombre.getAttribute('aria-label')).not.toMatch(/\d+ árbol/)
    }
  })
})

describe('MapaSectores', () => {
  it('dibuja un sector por cada dato, con su nombre accesible', () => {
    render(<MapaConEstado />)
    const sectores = screen.getAllByRole('button')
    expect(sectores).toHaveLength(SECTORES.length)
    expect(screen.getByRole('button', { name: NOMBRE_SECTOR_1 })).toBeInTheDocument()
    expect(sectores.every((sector) => sector.getAttribute('d')?.startsWith('M'))).toBe(true)
  })

  it('el hover resalta un sector y atenúa los otros 4; al salir todo vuelve', () => {
    const { container } = render(<MapaConEstado />)
    const sector1 = screen.getByRole('button', { name: NOMBRE_SECTOR_1 })

    fireEvent.pointerEnter(sector1, { pointerType: 'mouse' })
    expect(grupoDe(sector1)).toHaveClass('sector--activo')
    expect(gruposAtenuados(container)).toHaveLength(SECTORES.length - 1)

    fireEvent.pointerLeave(sector1, { pointerType: 'mouse' })
    expect(grupoDe(sector1)).not.toHaveClass('sector--activo')
    expect(gruposAtenuados(container)).toHaveLength(0)
  })

  it('con el teclado: el foco resalta y Enter o Espacio seleccionan', () => {
    const alSeleccionar = vi.fn()
    render(<MapaConEstado alSeleccionar={alSeleccionar} />)
    const sector1 = screen.getByRole('button', { name: NOMBRE_SECTOR_1 })
    expect(sector1).toHaveAttribute('tabindex', '0')

    fireEvent.focus(sector1)
    expect(grupoDe(sector1)).toHaveClass('sector--activo')

    fireEvent.keyDown(sector1, { key: 'Enter' })
    expect(alSeleccionar).toHaveBeenLastCalledWith(1)
    expect(sector1).toHaveAttribute('aria-pressed', 'true')

    const sector2 = screen.getAllByRole('button')[1]
    fireEvent.keyDown(sector2, { key: ' ' })
    expect(alSeleccionar).toHaveBeenLastCalledWith(2)
  })

  it('al tacto: el primer toque resalta y el segundo selecciona', () => {
    const alSeleccionar = vi.fn()
    render(<MapaConEstado alSeleccionar={alSeleccionar} />)
    const sector1 = screen.getByRole('button', { name: NOMBRE_SECTOR_1 })

    const tocar = () => {
      fireEvent.pointerEnter(sector1, { pointerType: 'touch' })
      fireEvent.pointerDown(sector1, { pointerType: 'touch' })
      fireEvent.focus(sector1)
      fireEvent.click(sector1)
    }

    tocar()
    expect(grupoDe(sector1)).toHaveClass('sector--activo')
    expect(alSeleccionar).not.toHaveBeenCalled()

    tocar()
    expect(alSeleccionar).toHaveBeenCalledWith(1)
  })

  it('los sectores provisionales llevan borde punteado y la nota sale de los datos', () => {
    const { container, rerender } = render(<MapaConEstado />)
    const provisionales = SECTORES.filter((sector) => sector.properties.provisional)
    expect(container.querySelectorAll('.sector--provisional')).toHaveLength(provisionales.length)
    expect(screen.getByText(TEXTOS_MAPA.limitesProvisionales)).toBeInTheDocument()

    const sinProvisionales = SECTORES.map((sector) => ({
      ...sector,
      properties: { ...sector.properties, provisional: false },
    }))
    rerender(<MapaConEstado sectores={sinProvisionales} />)
    expect(screen.queryByText(TEXTOS_MAPA.limitesProvisionales)).not.toBeInTheDocument()
  })

  it('los glifos son decorativos', () => {
    const { container } = render(<MapaConEstado />)
    const glifos = container.querySelectorAll('.glifo-arbol')
    expect(glifos.length).toBeGreaterThan(0)
    glifos.forEach((glifo) => expect(glifo.closest('[aria-hidden="true"]')).not.toBeNull())
  })
})
