import QRCode from 'qrcode'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { OPCIONES_QR, PLACA_CODIGO, PLACA_QR } from '@/config/placas'
import { pintarPlaca } from './pintarPlaca'
import { urlDeFicha } from './urlFicha'

vi.mock('qrcode', () => ({ default: { toCanvas: vi.fn() } }))

// jsdom no dibuja: un lienzo falso que anota lo que se le pide. Cada letra mide medio tamaño.
function lienzoFalso() {
  const lienzo = {
    font: '',
    textos: [] as { texto: string; fuente: string }[],
    measureText: (texto: string) => ({
      width: texto.length * (Number(/(\d+)px/.exec(lienzo.font)?.[1]) / 2),
    }),
    fillText: (texto: string) => lienzo.textos.push({ texto, fuente: lienzo.font }),
    drawImage: vi.fn(),
    clearRect: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    roundRect: vi.fn(),
    clip: vi.fn(),
    translate: vi.fn(),
    fill: vi.fn(),
  }
  const destino = document.createElement('canvas')
  vi.spyOn(destino, 'getContext').mockReturnValue(lienzo as unknown as RenderingContext as never)
  return { lienzo, destino }
}

const recursos = { base: {} as CanvasImageSource, urlSitio: 'https://censo.prueba.invalid' }

afterEach(() => vi.clearAllMocks())

describe('pintarPlaca', () => {
  it('la dirección de la ficha es <sitio>/arbol/<código>', () => {
    expect(urlDeFicha(recursos.urlSitio, 'S01-A034')).toBe(
      'https://censo.prueba.invalid/arbol/S01-A034',
    )
  })

  it('pinta a 980×1480 la base, el código, el nombre y el QR de la ficha', async () => {
    const { lienzo, destino } = lienzoFalso()
    await pintarPlaca(destino, { codigo: 'S01-A001', nombre: 'Molle' }, recursos)

    expect([destino.width, destino.height]).toEqual([980, 1480])
    expect(QRCode.toCanvas).toHaveBeenCalledWith(
      expect.any(HTMLCanvasElement),
      'https://censo.prueba.invalid/arbol/S01-A001',
      { ...OPCIONES_QR, width: PLACA_QR.lado },
    )
    expect(lienzo.textos.map(({ texto }) => texto)).toEqual(['S01-A001', 'Molle'])
    // La imagen base y el QR
    expect(lienzo.drawImage).toHaveBeenCalledTimes(2)
  })

  it('achica la letra hasta que un texto largo quepa', async () => {
    const { lienzo, destino } = lienzoFalso()
    await pintarPlaca(destino, { codigo: 'X'.repeat(30), nombre: '' }, recursos)

    const tamano = Number(/(\d+)px/.exec(lienzo.textos[0].fuente)?.[1])
    expect(tamano).toBeLessThan(PLACA_CODIGO.tamano)
    expect((30 * tamano) / 2).toBeLessThanOrEqual(PLACA_CODIGO.anchoMaximo)
  })

  it('no pinta si ya hay un pedido más nuevo', async () => {
    const { lienzo, destino } = lienzoFalso()
    await pintarPlaca(destino, { codigo: 'S01-A001', nombre: '' }, recursos, () => false)
    expect(lienzo.drawImage).not.toHaveBeenCalled()
  })
})
