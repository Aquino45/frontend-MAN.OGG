import JSZip from 'jszip'
import { describe, expect, it, vi } from 'vitest'
import { nombreDeArchivo, zipDePlacas } from './archivos'

const placas = [
  { codigo: 'S01-A001', nombre: 'Molle' },
  { codigo: 'S01-A002', nombre: 'Palma real' },
]
const pintar = async () => new Blob(['png'])

describe('archivos de las placas', () => {
  it('nombra el PNG con el código, sin caracteres raros', () => {
    expect(nombreDeArchivo(' S01/A 1 ')).toBe('Placa-S01-A-1.png')
    expect(nombreDeArchivo('')).toBe('Placa-UPeU.png')
  })

  it('el .zip trae un PNG por árbol y avisa el progreso', async () => {
    const alProgresar = vi.fn()
    const contenido = await zipDePlacas(placas, { pintar, alProgresar })
    const zip = await JSZip.loadAsync(contenido)

    expect(Object.keys(zip.files)).toEqual(['Placa-S01-A001.png', 'Placa-S01-A002.png'])
    expect(alProgresar.mock.calls).toEqual([[1], [2]])
  })

  it('se corta si se cancela', async () => {
    const corte = new AbortController()
    const promesa = zipDePlacas(placas, {
      pintar,
      alProgresar: () => corte.abort(),
      signal: corte.signal,
    })
    await expect(promesa).rejects.toThrow()
  })
})
