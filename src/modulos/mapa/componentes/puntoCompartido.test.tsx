import { render } from '@testing-library/react'
import type { Map as MapaMapLibre } from 'maplibre-gl'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { arbolesSector1Mock } from '@/mocks'
import { MarcadoresArboles } from './MarcadoresArboles'
import { PuntosArboles } from './PuntosArboles'

// El punto de árbol es uno solo: aquí se anota a qué árboles dibuja en cada vista.
const testigo = vi.hoisted(() => ({ codigos: [] as string[] }))

vi.mock('./PuntoArbol', async (importarOriginal) => {
  const original = await importarOriginal<typeof import('./PuntoArbol')>()
  return {
    PuntoArbol: (props: React.ComponentProps<typeof original.PuntoArbol>) => {
      testigo.codigos.push(props.arbol.codigo)
      return <original.PuntoArbol {...props} />
    },
  }
})

vi.mock('maplibre-gl', () => ({
  Marker: class {
    setLngLat() {
      return this
    }
    addTo() {
      return this
    }
    remove() {
      return this
    }
  },
}))

const ARBOLES = arbolesSector1Mock.features
const CODIGOS = ARBOLES.map((arbol) => arbol.properties.codigo).sort()
const SIN_ACCION = () => {}

describe('un solo punto de árbol para las tres vistas', () => {
  beforeEach(() => {
    testigo.codigos = []
  })

  it('el mapa ilustrado dibuja cada árbol con PuntoArbol', () => {
    render(
      <svg>
        <PuntosArboles
          sectorId={701}
          arboles={ARBOLES}
          proyectarPosicion={([longitud, latitud]) => ({ x: longitud, y: -latitud })}
          radio={6}
          codigoResaltado={null}
          claveEspecie={null}
          onResaltar={SIN_ACCION}
          onAbrir={SIN_ACCION}
        />
      </svg>,
    )
    expect([...new Set(testigo.codigos)].sort()).toEqual(CODIGOS)
  })

  it('Calles y Satélite dibujan cada árbol con el mismo PuntoArbol, dentro de su marcador', () => {
    render(
      <MarcadoresArboles
        mapa={{} as MapaMapLibre}
        sectorId={702}
        arboles={ARBOLES}
        codigoResaltado={null}
        claveEspecie={null}
        onResaltar={SIN_ACCION}
        onAbrir={SIN_ACCION}
      />,
    )
    expect([...new Set(testigo.codigos)].sort()).toEqual(CODIGOS)
  })
})
