import { describe, expect, it } from 'vitest'
import { contraste, resolver, tokensDeTema } from '@/test/contraste'
import follaje from './follaje.tokens.css?raw'
import colores from './tokens.css?raw'

// El árbol de la portada y los sprites por especie sobre los fondos de la interfaz, en los 2 temas.
// Regla: el contorno de 1 celda (lo único que toca el fondo) lleva ≥ 3:1; los tonos de adentro
// solo tienen que distinguirse de su vecino (≥ 1.3:1), porque nunca tocan el fondo.
const TEMAS = [
  ['oscuro', tokensDeTema(`${colores}\n${follaje}`, 'oscuro')],
  ['claro', tokensDeTema(`${colores}\n${follaje}`, 'claro')],
] as const
const FONDOS = ['--color-fondo', '--color-tarjeta', '--color-superficie']
const ESPECIES = ['palma', 'huarango', 'molle', 'ficus'] as const
// Prefijo de los tokens de follaje: el árbol de la portada y el genérico usan el base
const JUEGOS = ['--follaje', ...ESPECIES.map((especie) => `--follaje-${especie}`)]

describe.each(TEMAS)('árbol y sprites (tema %s)', (_, tokens) => {
  it.each(JUEGOS)('%s: el contorno de la copa lleva ≥ 3:1 sobre los fondos', (juego) => {
    for (const fondo of FONDOS) {
      expect(contraste(tokens, `${juego}-contorno`, fondo)).toBeGreaterThanOrEqual(3)
    }
  })

  it.each(JUEGOS)('%s: los tonos de la copa se distinguen de su vecino (≥ 1.3:1)', (juego) => {
    for (const [oscuro, claro] of [
      ['sombra', 'medio'],
      ['medio', 'hoja'],
      ['hoja', 'luz'],
    ]) {
      expect(contraste(tokens, `${juego}-${oscuro}`, `${juego}-${claro}`)).toBeGreaterThanOrEqual(
        1.3,
      )
    }
  })

  it.each(ESPECIES.filter((especie) => especie !== 'ficus'))(
    '%s: el rasgo de acento resalta sobre el tono medio (≥ 1.5:1)',
    (especie) => {
      expect(
        contraste(tokens, `--follaje-${especie}-acento`, `--follaje-${especie}-medio`),
      ).toBeGreaterThanOrEqual(1.5)
    },
  )

  it('el tronco: contorno ≥ 3:1 sobre los fondos y tonos vecinos ≥ 1.3:1', () => {
    for (const fondo of FONDOS) {
      expect(contraste(tokens, '--corteza-borde', fondo)).toBeGreaterThanOrEqual(3)
    }
    expect(contraste(tokens, '--corteza-sombra', '--corteza')).toBeGreaterThanOrEqual(1.3)
    expect(contraste(tokens, '--corteza', '--corteza-luz')).toBeGreaterThanOrEqual(1.3)
  })

  it('la copa y el tronco no se confunden entre sí (≥ 1.3:1 entre el medio y la corteza)', () => {
    expect(contraste(tokens, '--follaje-medio', '--corteza')).toBeGreaterThanOrEqual(1.3)
  })
})

describe('los tokens del árbol', () => {
  it('cada color es un hex de 6 dígitos o una referencia que se resuelve', () => {
    const [, oscuro] = TEMAS[0]
    for (const [nombre] of oscuro) {
      if (/^--(follaje|corteza)/.test(nombre)) {
        expect(() => resolver(`var(${nombre})`, oscuro)).not.toThrow()
      }
    }
  })
})

describe('símbolo del logo y favicon', () => {
  it.each(TEMAS)(
    'la insignia se lee sobre el fondo y su visto sobre ella (tema %s)',
    (nombre, tokens) => {
      // Oscuro: insignia amarilla sobre el azul; claro: insignia azul sobre el fondo claro
      const insignia = nombre === 'oscuro' ? '--upeu-amarillo' : '--upeu-azul'
      const visto = nombre === 'oscuro' ? '--upeu-azul' : '--upeu-amarillo'
      expect(contraste(tokens, insignia, '--color-fondo')).toBeGreaterThanOrEqual(3)
      expect(contraste(tokens, visto, insignia)).toBeGreaterThanOrEqual(4.5)
    },
  )

  // El favicon no sigue el tema: sus tonos de borde se leen sobre una pestaña blanca y una oscura
  it.each([
    ['blanca', '--blanco'],
    ['oscura', '--tronco-noche'],
  ])('los tonos de borde del favicon se leen sobre una pestaña %s (≥ 3:1)', (_, pestana) => {
    const [, tokens] = TEMAS[0]
    for (const borde of ['--follaje-medio', '--corteza-luz']) {
      expect(contraste(tokens, borde, pestana)).toBeGreaterThanOrEqual(3)
    }
    // La insignia lleva un anillo azul sobre claro y un disco amarillo sobre oscuro
    const disco = pestana === '--blanco' ? '--upeu-azul' : '--upeu-amarillo'
    expect(contraste(tokens, disco, pestana)).toBeGreaterThanOrEqual(3)
  })
})
