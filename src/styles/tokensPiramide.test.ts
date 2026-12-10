import { describe, expect, it } from 'vitest'
import tokensCss from './piramide.tokens.css?raw'

// Anchos de cada nivel de la pirámide de logos institucionales (% del ancho de la pirámide)
const PORCENTAJES = (prefijo: string, texto: string) =>
  [1, 2, 3, 4].map((n) => {
    const hallado = new RegExp(`--${prefijo}-${n}:\\s*(\\d+)%`).exec(texto)
    return hallado ? Number(hallado[1]) : NaN
  })

const bloqueEstrecho = () => {
  const inicio = tokensCss.indexOf('@media (max-width: 37rem)')
  return inicio === -1 ? '' : tokensCss.slice(inicio)
}

describe('tokens de la pirámide de logos', () => {
  it('escritorio: 100 / 85 / 70 / 55 %', () => {
    const hastaMedia = tokensCss.slice(0, tokensCss.indexOf('@media (max-width: 37rem)'))
    expect(PORCENTAJES('piramide-ancho', hastaMedia)).toEqual([100, 85, 70, 55])
  })

  it('a 360 px (max-width: 37rem): 100 / 88 / 76 / 64 %', () => {
    expect(PORCENTAJES('piramide-ancho', bloqueEstrecho())).toEqual([100, 88, 76, 64])
  })

  it('la compacta de Inicio también decrece de arriba abajo, sin igualar niveles', () => {
    const anchos = PORCENTAJES('piramide-compacta-ancho', tokensCss)
    expect(anchos[0]).toBe(100)
    for (let i = 1; i < anchos.length; i++) expect(anchos[i]).toBeLessThan(anchos[i - 1])
  })

  it('hay un ancho máximo de pirámide para escritorio y otro más angosto para la franja', () => {
    expect(tokensCss).toMatch(/--piramide-ancho-maximo:\s*[\d.]+rem/)
    expect(tokensCss).toMatch(/--piramide-compacta-ancho-maximo:\s*[\d.]+rem/)
  })
})
