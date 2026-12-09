import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { ArbolFeature } from '@/api/cliente'
import {
  ESTRELLA_CONTORNO,
  TEXTOS_ESPECIE,
  TEXTOS_ESTADOS,
  TEXTOS_MAPA,
  TEXTOS_PANEL,
} from '@/config/constantes'
import { arbolesSector1Mock, sectoresMock } from '@/mocks'
import type { EstadoArbolesDeSector } from '../hooks/useArbolesDeSector'
import { arbolesDeVariasEspecies, ESPECIE_MOLLE } from '../lib/arbolesDePrueba'
import { PanelSector } from './PanelSector'

const SECTOR_1 = sectoresMock.features[0].properties
const SECTOR_PROVISIONAL = sectoresMock.features.find(
  (sector) => sector.properties.provisional,
)!.properties
const FRASE = 'Contando árboles…'

function montar(
  arboles: EstadoArbolesDeSector,
  acciones: Partial<{
    onResaltar: (codigo: string | null) => void
    onAbrir: (codigo: string) => void
    onVolver: () => void
    onReintentar: () => void
    onSeleccionarEspecie: (clave: string | null) => void
  }> = {},
  sector = SECTOR_1,
  codigoResaltado: string | null = null,
  claveEspecie: string | null = null,
) {
  return render(
    <PanelSector
      sector={sector}
      arboles={arboles}
      fraseCarga={FRASE}
      codigoResaltado={codigoResaltado}
      claveEspecie={claveEspecie}
      onSeleccionarEspecie={acciones.onSeleccionarEspecie ?? (() => {})}
      onResaltar={acciones.onResaltar ?? (() => {})}
      onAbrir={acciones.onAbrir ?? (() => {})}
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

  it('estado listo: una fila por árbol, en el orden de la API, y sus datos', () => {
    montar({ estado: 'listo', arboles: arbolesSector1Mock.features })
    const filas = screen.getAllByRole('listitem')
    expect(filas.map((fila) => fila.querySelector('.mapa-fila__codigo')?.textContent)).toEqual(
      arbolesSector1Mock.features.map((arbol) => arbol.properties.codigo),
    )
    expect(screen.getByText('Molle')).toBeInTheDocument()
    expect(screen.getByText('Prosopis pallida')).toBeInTheDocument()
    expect(screen.getByText('Regular')).toBeInTheDocument()
  })

  it('un árbol sin nombre dice «Sin dato» y uno sin ubicación dice «Sin ubicación»', () => {
    const sinUbicacion: ArbolFeature = {
      ...arbolesSector1Mock.features[3],
      geometry: null,
    }
    montar({ estado: 'listo', arboles: [sinUbicacion] })
    expect(screen.getAllByText(TEXTOS_PANEL.sinDatoNombre).length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText(TEXTOS_PANEL.sinUbicacion)).toBeInTheDocument()
  })

  it('click abre el árbol; hover y foco lo resaltan, y «Volver» sale del sector', () => {
    const alAbrir = vi.fn()
    const alResaltar = vi.fn()
    const alVolver = vi.fn()
    montar(
      { estado: 'listo', arboles: arbolesSector1Mock.features },
      { onAbrir: alAbrir, onResaltar: alResaltar, onVolver: alVolver },
    )
    const [primera] = screen.getAllByRole('button', { name: /S01-A001/ })
    fireEvent.pointerEnter(primera)
    expect(alResaltar).toHaveBeenLastCalledWith('S01-A001')
    fireEvent.pointerLeave(primera)
    expect(alResaltar).toHaveBeenLastCalledWith(null)
    fireEvent.click(primera)
    expect(alAbrir).toHaveBeenCalledWith('S01-A001')
    fireEvent.click(screen.getByRole('button', { name: new RegExp(TEXTOS_PANEL.volverASectores) }))
    expect(alVolver).toHaveBeenCalledOnce()
  })

  it('ninguna fila lleva «Destacado» ni estrella fija, aunque la API marque un destacado', () => {
    const { container } = montar({ estado: 'listo', arboles: arbolesSector1Mock.features })
    expect(arbolesSector1Mock.features.some((arbol) => arbol.properties.destacado)).toBe(true)
    expect(screen.queryByText('Destacado')).toBeNull()
    expect(container.querySelector('.mapa-fila__destacado')).toBeNull()
    expect(container.querySelector('.mapa-fila__estrella')).toBeNull()
  })

  describe('especies del sector', () => {
    const ARBOLES = arbolesDeVariasEspecies()

    it('sobre la lista hay un selector con cada especie y su conteo', () => {
      montar({ estado: 'listo', arboles: ARBOLES })
      const grupo = screen.getByRole('group', { name: TEXTOS_ESPECIE.grupo })
      expect(grupo).toHaveTextContent('Molle (3)')
      expect(grupo).toHaveTextContent('Huarango (2)')
    })

    it('el selector va antes de la lista de árboles', () => {
      montar({ estado: 'listo', arboles: ARBOLES })
      const grupo = screen.getByRole('group', { name: TEXTOS_ESPECIE.grupo })
      const lista = screen.getByRole('list', { name: TEXTOS_PANEL.tituloLista })
      expect(grupo.compareDocumentPosition(lista) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    })

    it('no hay selector mientras carga, con error o sin árboles', () => {
      for (const estado of [
        { estado: 'cargando' },
        { estado: 'error' },
        { estado: 'listo', arboles: [] },
      ] as EstadoArbolesDeSector[]) {
        const { unmount } = montar(estado)
        expect(screen.queryByRole('group', { name: TEXTOS_ESPECIE.grupo })).toBeNull()
        unmount()
      }
    })

    it('elegir una especie avisa su clave', () => {
      const alSeleccionar = vi.fn()
      montar({ estado: 'listo', arboles: ARBOLES }, { onSeleccionarEspecie: alSeleccionar })
      fireEvent.click(screen.getByRole('button', { name: 'Molle (3)' }))
      expect(alSeleccionar).toHaveBeenCalledWith(ESPECIE_MOLLE.clave)
    })

    it('la especie elegida se marca en el selector y en cada una de sus filas', () => {
      const { container } = montar(
        { estado: 'listo', arboles: ARBOLES },
        {},
        SECTOR_1,
        null,
        ESPECIE_MOLLE.clave,
      )
      expect(screen.getByRole('button', { name: 'Molle (3)' })).toHaveAttribute(
        'aria-pressed',
        'true',
      )
      expect(screen.getByRole('button', { name: 'Huarango (2)' })).toHaveAttribute(
        'aria-pressed',
        'false',
      )
      const marcadas = [...container.querySelectorAll('.mapa-fila__especie-marca')].map(
        (marca) => marca.closest('li')?.querySelector('.mapa-fila__codigo')?.textContent,
      )
      expect(marcadas).toEqual(['T-M1', 'T-M2', 'T-M3'])
      const marca = container.querySelector('.mapa-fila__especie-marca') as HTMLElement
      expect(marca).toHaveTextContent(TEXTOS_ESPECIE.seleccionada)
      expect(marca.querySelector('path')).toHaveAttribute('d', ESTRELLA_CONTORNO)
    })

    it('sin especie elegida ninguna fila lleva la marca', () => {
      const { container } = montar({ estado: 'listo', arboles: ARBOLES })
      expect(container.querySelector('.mapa-fila__especie-marca')).toBeNull()
    })
  })

  it('la fila del árbol resaltado se marca', () => {
    const { container } = montar(
      { estado: 'listo', arboles: arbolesSector1Mock.features },
      {},
      SECTOR_1,
      'S01-A012',
    )
    expect(container.querySelectorAll('.mapa-fila--resaltada')).toHaveLength(1)
    expect(container.querySelector('.mapa-fila--resaltada')).toHaveAttribute(
      'data-codigo',
      'S01-A012',
    )
  })
})
