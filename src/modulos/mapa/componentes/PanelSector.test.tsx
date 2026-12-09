import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TEXTOS_ESPECIE, TEXTOS_ESTADOS, TEXTOS_MAPA, TEXTOS_PANEL } from '@/config/constantes'
import { arbolesSector1Mock, sectoresMock } from '@/mocks'
import type { EstadoArbolesDeSector } from '../hooks/useArbolesDeSector'
import { arbolDePrueba, arbolesDeVariasEspecies, ESPECIE_MOLLE } from '../lib/arbolesDePrueba'
import type { EspecieDelSector } from '../lib/especiesDeSector'
import { PanelSector } from './PanelSector'

const SECTOR_1 = sectoresMock.features[0].properties
const SECTOR_PROVISIONAL = sectoresMock.features.find(
  (sector) => sector.properties.provisional,
)!.properties
const FRASE = 'Contando árboles…'

function montar(
  arboles: EstadoArbolesDeSector,
  acciones: Partial<{
    onElegirEspecie: (especie: EspecieDelSector) => void
    onVolver: () => void
    onReintentar: () => void
  }> = {},
  sector = SECTOR_1,
  claveEspecie: string | null = null,
) {
  return render(
    <PanelSector
      sector={sector}
      arboles={arboles}
      fraseCarga={FRASE}
      claveEspecie={claveEspecie}
      onElegirEspecie={acciones.onElegirEspecie ?? (() => {})}
      onVolver={acciones.onVolver ?? (() => {})}
      onReintentar={acciones.onReintentar ?? (() => {})}
    />,
  )
}

describe('PanelSector', () => {
  it('la cabecera muestra el nombre, el total y la nota de límites provisionales', () => {
    montar({ estado: 'cargando' }, {}, SECTOR_PROVISIONAL)
    expect(screen.getByRole('heading', { name: SECTOR_PROVISIONAL.nombre })).toBeInTheDocument()
    expect(screen.getByText(TEXTOS_MAPA.limitesProvisionales)).toBeInTheDocument()
  })

  it('un sector definitivo no lleva la nota de límites provisionales', () => {
    montar({ estado: 'cargando' }, {}, { ...SECTOR_1, provisional: false })
    expect(screen.queryByText(TEXTOS_MAPA.limitesProvisionales)).not.toBeInTheDocument()
  })

  it('estado cargando: muestra la frase de carga', () => {
    montar({ estado: 'cargando' })
    const estado = screen.getByRole('status')
    expect(estado).toHaveTextContent(FRASE)
    expect(estado).toHaveAttribute('aria-busy', 'true')
    expect(estado).toHaveClass('estado-carga--lista')
  })

  it('estado error: usa el error compartido y «Reintentar» lo pide de nuevo', () => {
    const alReintentar = vi.fn()
    montar({ estado: 'error', error: new Error('503') }, { onReintentar: alReintentar })
    expect(screen.getByRole('alert')).toHaveTextContent(TEXTOS_PANEL.errorArboles)
    const reintentar = screen.getByRole('button', { name: TEXTOS_ESTADOS.reintentar })
    expect(reintentar).toHaveClass('boton', 'boton--secundario')
    fireEvent.click(reintentar)
    expect(alReintentar).toHaveBeenCalledOnce()
  })

  it('estado vacío: usa el vacío compartido y dice «Aún sin árboles registrados»', () => {
    const { container } = montar({ estado: 'listo', arboles: [] })
    expect(screen.getByText(TEXTOS_PANEL.sinArboles)).toBeInTheDocument()
    expect(container.querySelector('.estado--vacio')).not.toBeNull()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('«Volver a los sectores» es un botón secundario del sistema', () => {
    montar({ estado: 'cargando' })
    const volver = screen.getByRole('button', { name: new RegExp(TEXTOS_PANEL.volverASectores) })
    expect(volver).toHaveClass('boton', 'boton--secundario')
    expect(volver).not.toHaveClass('boton--texto')
  })

  it('estado listo: una tarjeta por especie, de más a menos ejemplares, sin códigos', () => {
    montar({ estado: 'listo', arboles: arbolesDeVariasEspecies() })
    const lista = screen.getByRole('list', { name: TEXTOS_ESPECIE.grupo })
    const tarjetas = within(lista).getAllByRole('listitem')
    expect(tarjetas).toHaveLength(2)
    expect(tarjetas[0]).toHaveTextContent('Molle')
    expect(tarjetas[0]).toHaveTextContent('3 ejemplares')
    expect(tarjetas[1]).toHaveTextContent('Huarango')
    expect(tarjetas[1]).toHaveTextContent('2 ejemplares')
    expect(lista).not.toHaveTextContent(/T-[MH]\d|T-SN/)
  })

  it('con los árboles del mock no muestra códigos, estados ni «Sin ubicación»', () => {
    montar({ estado: 'listo', arboles: arbolesSector1Mock.features })
    const lista = screen.getByRole('list', { name: TEXTOS_ESPECIE.grupo })
    expect(lista).not.toHaveTextContent(/S01-A\d+/)
    expect(lista).not.toHaveTextContent('Regular')
    expect(lista).not.toHaveTextContent('Sin ubicación')
    expect(lista).toHaveTextContent('Prosopis pallida')
  })

  it('no hay botones de filtro por especie ni un grupo «Especies del sector»', () => {
    montar({ estado: 'listo', arboles: arbolesDeVariasEspecies() })
    expect(screen.queryByRole('group', { name: TEXTOS_ESPECIE.grupo })).toBeNull()
    expect(screen.queryByRole('button', { name: /\(\d+\)/ })).toBeNull()
  })

  it('elegir una tarjeta avisa la especie con su árbol representativo', () => {
    const alElegir = vi.fn()
    montar({ estado: 'listo', arboles: arbolesDeVariasEspecies() }, { onElegirEspecie: alElegir })
    fireEvent.click(screen.getByRole('button', { name: /^Molle/ }))
    expect(alElegir).toHaveBeenCalledWith(
      expect.objectContaining({ clave: ESPECIE_MOLLE.clave, codigoRepresentativo: 'T-M1' }),
    )
  })

  it('la tarjeta «No identificado» sale al final, aunque tenga más ejemplares', () => {
    const sinIdentificar = Array.from({ length: 6 }, (_, i) =>
      arbolDePrueba(`N-${i}`, 'No identificado', 'Por verificar'),
    )
    montar({ estado: 'listo', arboles: [...sinIdentificar, ...arbolesDeVariasEspecies()] })
    const tarjetas = within(screen.getByRole('list', { name: TEXTOS_ESPECIE.grupo })).getAllByRole(
      'listitem',
    )
    expect(tarjetas.map((tarjeta) => tarjeta.textContent)).toEqual([
      expect.stringContaining('Molle'),
      expect.stringContaining('Huarango'),
      expect.stringContaining('No identificado'),
    ])
    expect(tarjetas[2]).toHaveTextContent('6 ejemplares')
  })

  it('«Volver» sale del sector', () => {
    const alVolver = vi.fn()
    montar({ estado: 'listo', arboles: arbolesDeVariasEspecies() }, { onVolver: alVolver })
    fireEvent.click(screen.getByRole('button', { name: new RegExp(TEXTOS_PANEL.volverASectores) }))
    expect(alVolver).toHaveBeenCalledOnce()
  })

  it('la especie elegida se marca con aria-pressed y con texto', () => {
    montar(
      { estado: 'listo', arboles: arbolesDeVariasEspecies() },
      {},
      SECTOR_1,
      ESPECIE_MOLLE.clave,
    )
    const molle = screen.getByRole('button', { name: /^Molle/ })
    expect(molle).toHaveAttribute('aria-pressed', 'true')
    expect(molle).toHaveTextContent(TEXTOS_ESPECIE.seleccionada)
    expect(screen.getByRole('button', { name: /^Huarango/ })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('no hay lista mientras carga, con error o sin árboles', () => {
    for (const estado of [
      { estado: 'cargando' },
      { estado: 'error' },
      { estado: 'listo', arboles: [] },
    ] as EstadoArbolesDeSector[]) {
      const { unmount } = montar(estado)
      expect(screen.queryByRole('list', { name: TEXTOS_ESPECIE.grupo })).toBeNull()
      unmount()
    }
  })
})
