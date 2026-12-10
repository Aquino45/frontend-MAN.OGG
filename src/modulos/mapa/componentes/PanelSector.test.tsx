import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { ConteoFila } from '@/api/cliente'
import { filaDeConteo } from '@/compartido/conteosDePrueba'
import type { EstadoConteosDelCampus } from '@/compartido/useConteosDelCampus'
import {
  TEXTOS_CONTEOS,
  TEXTOS_ESPECIE,
  TEXTOS_ESTADOS,
  TEXTOS_MAPA,
  TEXTOS_PANEL,
} from '@/config/constantes'
import { sectoresMock } from '@/mocks'
import type { EstadoArbolesDeSector } from '../hooks/useArbolesDeSector'
import { arbolDePrueba, arbolesDeVariasEspecies, ESPECIE_MOLLE } from '../lib/arbolesDePrueba'
import type { EspecieDelSector } from '../lib/especiesDeSector'
import { PanelSector } from './PanelSector'

const SECTOR_1 = sectoresMock.features[0].properties
const SECTOR_PROVISIONAL = sectoresMock.features.find(
  (sector) => sector.properties.provisional,
)!.properties
const FRASE = 'Contando árboles…'

// Sector 1: Molle 3 vivos (1 sin ubicar) y 4 muertos; Huarango 2 vivos; «No identificado» 6 vivos y 9 muertos.
// Sector 2 (otro): una especie que no debe salir en el panel del sector 1.
const FILAS: ConteoFila[] = [
  filaDeConteo(1, 'Molle', 'Schinus molle', {
    vivosPublicados: 2,
    sinUbicar: 1,
    muertos: 4,
    enRevision: 1,
  }),
  filaDeConteo(1, 'Huarango', 'Prosopis pallida', { vivosPublicados: 2 }),
  filaDeConteo(1, 'No identificado', 'Por verificar', { vivosPublicados: 6, muertos: 9 }),
  filaDeConteo(2, 'Álamo', 'Populus alba', { vivosPublicados: 50 }),
]
const LISTOS: EstadoConteosDelCampus = { estado: 'listo', filas: FILAS }

function montar(
  arboles: EstadoArbolesDeSector,
  acciones: Partial<{
    onElegirEspecie: (especie: EspecieDelSector) => void
    onVolver: () => void
    onReintentar: () => void
    onReintentarConteos: () => void
  }> = {},
  sector = SECTOR_1,
  claveEspecie: string | null = null,
  conteos: EstadoConteosDelCampus = LISTOS,
) {
  return render(
    <PanelSector
      sector={sector}
      arboles={arboles}
      conteos={conteos}
      fraseCarga={FRASE}
      claveEspecie={claveEspecie}
      onElegirEspecie={acciones.onElegirEspecie ?? (() => {})}
      onVolver={acciones.onVolver ?? (() => {})}
      onReintentar={acciones.onReintentar ?? (() => {})}
      onReintentarConteos={acciones.onReintentarConteos ?? (() => {})}
    />,
  )
}

const LISTO = { estado: 'listo', arboles: arbolesDeVariasEspecies() } as const
const cabecera = () => document.querySelector('.panel-sector__cabecera') as HTMLElement

describe('PanelSector: cabecera', () => {
  it('muestra el nombre y la nota de límites provisionales', () => {
    montar({ estado: 'cargando' }, {}, SECTOR_PROVISIONAL)
    expect(screen.getByRole('heading', { name: SECTOR_PROVISIONAL.nombre })).toBeInTheDocument()
    expect(screen.getByText(TEXTOS_MAPA.limitesProvisionales)).toBeInTheDocument()
  })

  it('un sector definitivo no lleva la nota de límites provisionales', () => {
    montar({ estado: 'cargando' }, {}, { ...SECTOR_1, provisional: false })
    expect(screen.queryByText(TEXTOS_MAPA.limitesProvisionales)).not.toBeInTheDocument()
  })

  it('el total del sector es la suma de las filas de /conteos de ese sector: vivos, muertos y en revisión', () => {
    montar(LISTO)
    const cabecera = cabecera()
    const lineas = within(cabecera).getByRole('list', { name: TEXTOS_CONTEOS.grupo })
    expect(
      within(lineas)
        .getAllByRole('listitem')
        .map((linea) => linea.textContent),
    ).toEqual(['10 vivos (de ellos 1 sin ubicar)', '13 muertos', '1 en revisión'])
  })

  it('no usa el total que trae el sector: solo /conteos', () => {
    montar(LISTO, {}, { ...SECTOR_1, total_arboles: 9999 })
    expect(cabecera()).not.toHaveTextContent('9.999')
    expect(cabecera()).not.toHaveTextContent('9999')
  })

  it('mientras los conteos cargan o fallan, la cabecera no muestra números', () => {
    for (const conteos of [
      { estado: 'cargando' },
      { estado: 'error' },
    ] as EstadoConteosDelCampus[]) {
      const { unmount } = montar(LISTO, {}, SECTOR_1, null, conteos)
      expect(cabecera()).not.toHaveTextContent(/vivos/)
      unmount()
    }
  })
})

describe('PanelSector: estados', () => {
  it('cargando los árboles: muestra la frase de carga', () => {
    montar({ estado: 'cargando' })
    const estado = screen.getByRole('status')
    expect(estado).toHaveTextContent(FRASE)
    expect(estado).toHaveAttribute('aria-busy', 'true')
    expect(estado).toHaveClass('estado-carga--lista')
  })

  it('cargando los conteos: también muestra la frase de carga, sin lista', () => {
    montar(LISTO, {}, SECTOR_1, null, { estado: 'cargando' })
    expect(screen.getByRole('status')).toHaveTextContent(FRASE)
    expect(screen.queryByRole('list', { name: TEXTOS_ESPECIE.grupo })).toBeNull()
  })

  it('error de los árboles: usa el error compartido y «Reintentar» lo pide de nuevo', () => {
    const alReintentar = vi.fn()
    const alReintentarConteos = vi.fn()
    montar(
      { estado: 'error', error: new Error('503') },
      { onReintentar: alReintentar, onReintentarConteos: alReintentarConteos },
    )
    expect(screen.getByRole('alert')).toHaveTextContent(TEXTOS_PANEL.errorArboles)
    const reintentar = screen.getByRole('button', { name: TEXTOS_ESTADOS.reintentar })
    expect(reintentar).toHaveClass('boton', 'boton--secundario')
    fireEvent.click(reintentar)
    expect(alReintentar).toHaveBeenCalledOnce()
    expect(alReintentarConteos).not.toHaveBeenCalled()
  })

  it('error de /conteos: el error compartido con «Reintentar» solo de los conteos; el panel sigue en pie', () => {
    const alReintentar = vi.fn()
    const alReintentarConteos = vi.fn()
    const alVolver = vi.fn()
    montar(
      LISTO,
      { onReintentar: alReintentar, onReintentarConteos: alReintentarConteos, onVolver: alVolver },
      SECTOR_1,
      null,
      { estado: 'error', error: new Error('503') },
    )
    expect(screen.getByRole('alert')).toHaveTextContent(TEXTOS_CONTEOS.error)
    expect(screen.getByRole('heading', { name: SECTOR_1.nombre })).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: TEXTOS_ESPECIE.grupo })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: TEXTOS_ESTADOS.reintentar }))
    expect(alReintentarConteos).toHaveBeenCalledOnce()
    expect(alReintentar).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: new RegExp(TEXTOS_PANEL.volverASectores) }))
    expect(alVolver).toHaveBeenCalledOnce()
  })

  it('sin ninguna fila en ese sector: el vacío compartido «Aún sin árboles registrados»', () => {
    const { container } = montar(LISTO, {}, SECTOR_1, null, { estado: 'listo', filas: [] })
    expect(screen.getByText(TEXTOS_PANEL.sinArboles)).toBeInTheDocument()
    expect(container.querySelector('.estado--vacio')).not.toBeNull()
    expect(screen.queryByRole('list', { name: TEXTOS_ESPECIE.grupo })).not.toBeInTheDocument()
  })

  it('«Volver a los sectores» es un botón secundario del sistema', () => {
    montar({ estado: 'cargando' })
    const volver = screen.getByRole('button', { name: new RegExp(TEXTOS_PANEL.volverASectores) })
    expect(volver).toHaveClass('boton', 'boton--secundario')
    expect(volver).not.toHaveClass('boton--texto')
  })
})

describe('PanelSector: lista de especies', () => {
  it('una tarjeta por especie del sector: ejemplares = vivos, muertos aparte y «No identificado» al final', () => {
    montar(LISTO)
    const lista = screen.getByRole('list', { name: TEXTOS_ESPECIE.grupo })
    const tarjetas = within(lista).getAllByRole('listitem')
    expect(tarjetas.map((tarjeta) => tarjeta.textContent)).toEqual([
      expect.stringContaining('Molle'),
      expect.stringContaining('Huarango'),
      expect.stringContaining('No identificado'),
    ])
    expect(tarjetas[0]).toHaveTextContent('3 ejemplares')
    expect(tarjetas[0]).toHaveTextContent('4 muertos')
    expect(tarjetas[1]).toHaveTextContent('2 ejemplares')
    expect(tarjetas[1]).not.toHaveTextContent(/muert/)
    expect(tarjetas[2]).toHaveTextContent('6 ejemplares')
    expect(tarjetas[2]).toHaveTextContent('9 muertos')
    expect(lista).not.toHaveTextContent(/T-[MH]\d|T-SN/)
    expect(lista).not.toHaveTextContent('Álamo')
  })

  it('una especie sin árboles publicados sale sin botón', () => {
    const solo = [arbolDePrueba('T-H1', 'Huarango', 'Prosopis pallida')]
    montar({ estado: 'listo', arboles: solo })
    const molle = screen.getByText('Molle').closest('li') as HTMLElement
    expect(within(molle).queryByRole('button')).toBeNull()
    expect(molle).toHaveTextContent('3 ejemplares')
    expect(screen.getByRole('button', { name: /^Huarango/ })).toBeInTheDocument()
  })

  it('no hay botones de filtro por especie ni un grupo «Especies del sector»', () => {
    montar(LISTO)
    expect(screen.queryByRole('group', { name: TEXTOS_ESPECIE.grupo })).toBeNull()
    expect(screen.queryByRole('button', { name: /\(\d+\)/ })).toBeNull()
  })

  it('elegir una tarjeta avisa la especie con su árbol representativo', () => {
    const alElegir = vi.fn()
    montar(LISTO, { onElegirEspecie: alElegir })
    fireEvent.click(screen.getByRole('button', { name: /^Molle/ }))
    expect(alElegir).toHaveBeenCalledWith(
      expect.objectContaining({ clave: ESPECIE_MOLLE.clave, codigoRepresentativo: 'T-M1' }),
    )
  })

  it('«Volver» sale del sector', () => {
    const alVolver = vi.fn()
    montar(LISTO, { onVolver: alVolver })
    fireEvent.click(screen.getByRole('button', { name: new RegExp(TEXTOS_PANEL.volverASectores) }))
    expect(alVolver).toHaveBeenCalledOnce()
  })

  it('la especie elegida se marca con aria-pressed y con texto', () => {
    montar(LISTO, {}, SECTOR_1, ESPECIE_MOLLE.clave)
    const molle = screen.getByRole('button', { name: /^Molle/ })
    expect(molle).toHaveAttribute('aria-pressed', 'true')
    expect(molle).toHaveTextContent(TEXTOS_ESPECIE.seleccionada)
    expect(screen.getByRole('button', { name: /^Huarango/ })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('no hay lista mientras carga o con error', () => {
    for (const estado of [{ estado: 'cargando' }, { estado: 'error' }] as EstadoArbolesDeSector[]) {
      const { unmount } = montar(estado)
      expect(screen.queryByRole('list', { name: TEXTOS_ESPECIE.grupo })).toBeNull()
      unmount()
    }
  })
})
