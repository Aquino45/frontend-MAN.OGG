import { describe, expect, it } from 'vitest'
import licencias from '../../../docs/LICENCIAS.md?raw'
import paquete from '../../../package.json?raw'
import globalCss from '@/styles/base.estilos.css?raw'
import pantalla from './componentes/PantallaArbolPixelado.tsx?raw'

// La fuente del versículo es Cormorant Garamond (OFL), autohospedada con @fontsource: solo los 2 pesos que se usan,
// subconjunto latino, WOFF2, font-display: swap, y solo el easter egg la importa.
const PAQUETE = '@fontsource/cormorant-garamond'

const codigo = import.meta.glob(['/src/**/*.{ts,tsx}', '!/src/**/*.test.{ts,tsx}'], {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>
const estilos = import.meta.glob('/src/**/*.css', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

describe('fuente del versículo', () => {
  it('es una dependencia con versión exacta (sin ^ ni ~)', () => {
    expect(paquete).toMatch(/"@fontsource\/cormorant-garamond":\s*"\d+\.\d+\.\d+"/)
  })

  it('solo importa el subconjunto latino de los dos pesos usados (cursiva 500 y 600)', () => {
    const importaciones = [
      ...pantalla.matchAll(/import '(@fontsource\/cormorant-garamond\/[^']+)'/g),
    ].map((m) => m[1])
    expect(importaciones.sort()).toEqual([
      `${PAQUETE}/latin-500-italic.css`,
      `${PAQUETE}/latin-600.css`,
    ])
  })

  it('la importa solo el easter egg, no el resto de páginas ni los estilos globales', () => {
    const quienes = Object.entries(codigo)
      .filter(([, texto]) => texto.includes(PAQUETE))
      .map(([ruta]) => ruta)
    expect(quienes).toEqual(['/src/modulos/easteregg/componentes/PantallaArbolPixelado.tsx'])
    expect(globalCss).not.toContain(PAQUETE)
    expect(Object.values(estilos).some((texto) => texto.includes(PAQUETE))).toBe(false)
  })

  it('no se pide a un CDN externo', () => {
    const todo = [...Object.values(codigo), ...Object.values(estilos)].join('\n')
    expect(todo).not.toMatch(/fonts\.googleapis|fonts\.gstatic|cdn\.jsdelivr|unpkg\.com/)
  })

  it('la licencia (SIL OFL 1.1) está registrada en docs/LICENCIAS.md', () => {
    expect(licencias).toMatch(/Cormorant Garamond/)
    expect(licencias).toMatch(/SIL Open Font License,? (Version )?1\.1|OFL-1\.1/)
    expect(licencias).toMatch(/@fontsource\/cormorant-garamond/)
  })

  it('los créditos registran el contenido de YouTube: solo se carga cuando aparece el easter egg', () => {
    expect(licencias).toMatch(/YouTube/)
    expect(licencias).toMatch(/youtube-nocookie\.com/)
    expect(licencias).toMatch(/k22qHUma93k/)
    expect(licencias).toMatch(/solo cuando aparece el easter egg/i)
    expect(licencias).toMatch(/no se guarda ning[uú]n archivo de audio/i)
  })
})
