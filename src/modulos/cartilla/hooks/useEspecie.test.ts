import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { invalidarCacheCampus } from '@/compartido/cacheCampus'
import { arbolCompletoMock, arbolesSector1Mock, conteosMock, sectoresMock } from '@/mocks'
import { useEspecie } from './useEspecie'

const PEDIDO = 'S01-A012'
const MINIATURA = 'https://f.invalid/otro-mini.webp'
const GRANDE = 'https://f.invalid/otro.webp'
const OTRO = 'S01-A090'

// El árbol pedido sin foto y otro de su especie con ella (datos de prueba)
const pedido = arbolesSector1Mock.features.find((a) => a.properties.codigo === PEDIDO)!
const arboles = {
  ...arbolesSector1Mock,
  features: [
    pedido,
    {
      ...pedido,
      id: OTRO,
      properties: { ...pedido.properties, codigo: OTRO, foto_miniatura_url: MINIATURA },
    },
  ],
}
const sectores = { ...sectoresMock, features: [sectoresMock.features[0]] }

const responder = (cuerpo: unknown) => new Response(JSON.stringify(cuerpo), { status: 200 })

describe('useEspecie: foto grande de otro árbol de la especie', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', 'http://api.prueba.invalid/v1')
    vi.stubEnv('VITE_USAR_MOCKS', 'false')
    invalidarCacheCampus()
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    invalidarCacheCampus()
  })

  it('la pide a ese árbol y la entrega junto a su miniatura', async () => {
    const pedidas: string[] = []
    vi.stubGlobal(
      'fetch',
      vi.fn((entrada: RequestInfo | URL) => {
        const url = String(entrada)
        pedidas.push(url)
        if (url.endsWith('/sectores')) return Promise.resolve(responder(sectores))
        if (url.endsWith('/arboles')) return Promise.resolve(responder(arboles))
        if (url.endsWith('/conteos')) return Promise.resolve(responder(conteosMock))
        const foto = url.endsWith(OTRO) ? { foto_url: GRANDE, foto_miniatura_url: MINIATURA } : {}
        return Promise.resolve(responder({ ...arbolCompletoMock, ...foto }))
      }),
    )
    const { result } = renderHook(() => useEspecie(PEDIDO))
    await waitFor(() => {
      if (result.current.estado !== 'listo') throw new Error('cargando')
      expect(result.current.especie.foto).toEqual({ url: GRANDE, miniaturaUrl: MINIATURA })
    })
    expect(pedidas.some((url) => url.endsWith(`/arboles/${OTRO}`))).toBe(true)
  })
})
