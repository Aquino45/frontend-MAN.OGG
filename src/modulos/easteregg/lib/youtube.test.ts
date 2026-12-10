import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { MUSICA_EASTER_EGG } from '@/config/musicaEasterEgg'
import { cargarApiYoutube, reiniciarCargaYoutube, type ApiYoutube } from './youtube'

const SELECTOR = `script[src="${MUSICA_EASTER_EGG.urlApi}"]`
const apiFalsa = { Player: class {}, PlayerState: { PLAYING: 1 } } as unknown as ApiYoutube

function limpiar() {
  reiniciarCargaYoutube()
  document.querySelectorAll(SELECTOR).forEach((script) => script.remove())
  delete window.YT
  delete window.onYouTubeIframeAPIReady
}

describe('carga de la IFrame Player API', () => {
  beforeEach(limpiar)
  afterEach(limpiar)

  it('importar el módulo no carga nada: el script solo se agrega al pedirlo', () => {
    expect(document.querySelector(SELECTOR)).toBeNull()
  })

  it('al pedirla agrega un solo script asíncrono, aunque se pida dos veces', () => {
    void cargarApiYoutube().catch(() => {})
    const segunda = cargarApiYoutube().catch(() => {})
    expect(document.querySelectorAll(SELECTOR)).toHaveLength(1)
    expect(document.querySelector<HTMLScriptElement>(SELECTOR)?.async).toBe(true)
    void segunda
  })

  it('se resuelve cuando YouTube avisa con onYouTubeIframeAPIReady', async () => {
    const promesa = cargarApiYoutube()
    window.YT = apiFalsa
    window.onYouTubeIframeAPIReady?.()
    await expect(promesa).resolves.toBe(apiFalsa)
  })

  it('si la API ya está, la usa sin agregar ningún script', async () => {
    window.YT = apiFalsa
    await expect(cargarApiYoutube()).resolves.toBe(apiFalsa)
    expect(document.querySelector(SELECTOR)).toBeNull()
  })

  it('si el script falla, se rechaza (el easter egg sigue sin música) y se puede reintentar', async () => {
    const promesa = cargarApiYoutube()
    document.querySelector(SELECTOR)?.dispatchEvent(new Event('error'))
    await expect(promesa).rejects.toThrow()
    expect(document.querySelector(SELECTOR)).toBeNull()
  })
})
