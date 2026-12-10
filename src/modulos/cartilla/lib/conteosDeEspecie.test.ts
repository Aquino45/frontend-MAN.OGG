import { describe, expect, it } from 'vitest'
import { filaDeConteo, filasDePrueba } from '@/compartido/conteosDePrueba'
import { estadoConteosDeEspecie } from './conteosDeEspecie'

const LISTO = { estado: 'listo', filas: filasDePrueba() } as const

describe('estadoConteosDeEspecie', () => {
  it('con los conteos listos suma las filas de la especie en todo el campus', () => {
    expect(estadoConteosDeEspecie({ ...LISTO }, 'schinus molle')).toEqual({
      estado: 'listo',
      conteo: { vivos: 5, vivosPublicados: 1, sinUbicar: 4, muertos: 4, enRevision: 1 },
    })
  })

  it('una especie que no está en /conteos da conteo null', () => {
    expect(estadoConteosDeEspecie({ ...LISTO }, 'no existe')).toEqual({
      estado: 'listo',
      conteo: null,
    })
  })

  it('una especie sin clave (árbol sin nombre) da conteo null', () => {
    expect(estadoConteosDeEspecie({ ...LISTO }, null)).toEqual({ estado: 'listo', conteo: null })
  })

  it('cargando y error pasan tal cual', () => {
    expect(estadoConteosDeEspecie({ estado: 'cargando' }, 'schinus molle')).toEqual({
      estado: 'cargando',
    })
    expect(
      estadoConteosDeEspecie({ estado: 'error', error: new Error('x') }, 'schinus molle'),
    ).toEqual({ estado: 'error' })
  })

  it('usa la misma clave de especie que el resto: sin importar mayúsculas ni espacios', () => {
    const filas = [filaDeConteo(1, 'Molle', '  Schinus MOLLE ', { vivosPublicados: 2 })]
    const estado = estadoConteosDeEspecie({ estado: 'listo', filas }, 'schinus molle')
    expect(estado.estado === 'listo' && estado.conteo?.vivos).toBe(2)
  })
})
