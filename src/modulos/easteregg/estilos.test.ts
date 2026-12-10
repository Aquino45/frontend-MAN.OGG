import { describe, expect, it } from 'vitest'
import { contraste, tokensDeTema } from '@/test/contraste'
import escala from '@/styles/escala.tokens.css?raw'
import colores from '@/styles/tokens.css?raw'
import css from './estilos.css?raw'

describe('estilos del easter egg', () => {
  it('el árbol se ve con píxeles nítidos y con su alto máximo de la variable', () => {
    expect(css).toMatch(/image-rendering:\s*pixelated/)
    expect(css).toMatch(/height:\s*var\(--easteregg-alto-max\)/)
    expect(css).not.toMatch(/\bheight:\s*100%/)
  })

  it('la capa va sobre el fondo oscuro del tema, centrada', () => {
    expect(css).toMatch(/background:\s*var\(--tronco-noche\)/)
    expect(css).toMatch(/place-items:\s*center/)
  })

  it('el versículo es legible sobre el fondo oscuro: color de token con contraste AA en los dos temas', () => {
    expect(css).toMatch(/\.easteregg__versiculo\s*\{[^}]*color:\s*var\(--texto-lectura\)/)
    for (const tema of ['oscuro', 'claro'] as const) {
      expect(
        contraste(tokensDeTema(colores, tema), '--texto-lectura', '--tronco-noche'),
      ).toBeGreaterThanOrEqual(4.5)
    }
  })

  const regla = (selector: string) =>
    css.slice(css.indexOf(`${selector} {`), css.indexOf('}', css.indexOf(`${selector} {`)))

  it('el versículo va centrado y sin desbordar', () => {
    expect(regla('.easteregg__versiculo')).toMatch(/text-align:\s*center/)
    expect(regla('.easteregg__versiculo')).toMatch(/max-inline-size:/)
    expect(regla('.easteregg__versiculo')).toMatch(/overflow-wrap:\s*(anywhere|break-word)/)
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}|rgba?\(/)
  })

  it('el versículo va en una serif de cita, en cursiva grande, con tamaño fluido (clamp) de tokens', () => {
    const texto = regla('.easteregg__versiculo-texto')
    expect(texto).toMatch(/font-family:\s*var\(--fuente-cita\)/)
    expect(texto).toMatch(/font-style:\s*italic/)
    expect(texto).toMatch(/font-size:\s*var\(--texto-versiculo\)/)
    expect(escala).toMatch(/--fuente-cita:\s*'Cormorant Garamond',[^;]*serif/)
    expect(escala).toMatch(/--texto-versiculo:\s*clamp\(/)
    expect(escala).toMatch(/--texto-versiculo-cita:\s*clamp\(/)
  })

  it('la cita «— Josué 1:9» es más pequeña que el versículo y va debajo', () => {
    const cita = regla('.easteregg__versiculo-cita')
    expect(cita).toMatch(/font-family:\s*var\(--fuente-cita\)/)
    expect(cita).toMatch(/font-size:\s*var\(--texto-versiculo-cita\)/)
  })

  it('el versículo se lee sobre las hojas: va por encima y con una sombra del color del fondo', () => {
    expect(regla('.easteregg__versiculo')).toMatch(/position:\s*relative/)
    expect(regla('.easteregg__versiculo')).toMatch(/text-shadow:[^;]*var\(--tronco-noche\)/)
  })

  describe('hojas que caen', () => {
    it('la capa de hojas no captura clics ni tapa nada: absoluta, sin eventos y recortada', () => {
      const capa = regla('.easteregg__hojas')
      expect(capa).toMatch(/position:\s*absolute/)
      expect(capa).toMatch(/pointer-events:\s*none/)
      expect(capa).toMatch(/overflow:\s*hidden/)
    })

    it('las hojas solo animan transform y opacity (sin will-change: lo prohíbe el repo)', () => {
      const claves = [...css.matchAll(/@keyframes\s+([\w-]+)\s*\{([\s\S]*?\n\})/g)]
      expect(claves.length).toBeGreaterThanOrEqual(2)
      for (const [, nombre, cuerpo] of claves) {
        const propiedades = [...cuerpo.matchAll(/([a-z-]+)\s*:/g)].map((m) => m[1])
        for (const propiedad of propiedades) {
          expect(['transform', 'opacity'], `${nombre} anima ${propiedad}`).toContain(propiedad)
        }
      }
      expect(css).not.toMatch(/will-change/)
      expect(regla('.easteregg__hoja')).toMatch(/animation:/)
    })

    it('las hojas caen una sola vez (no se repiten) y el balanceo se mueve sin parar mientras caen', () => {
      expect(regla('.easteregg__hoja')).toMatch(/animation:[^;]*\bboth\b/)
      expect(regla('.easteregg__hoja-forma')).toMatch(/animation:[^;]*infinite/)
    })

    it('los tonos salen de los tokens del tema (verdes y ocres), sin colores literales', () => {
      for (const tono of ['verde', 'oliva', 'ocre', 'ambar']) {
        expect(css).toMatch(
          new RegExp(`\\.easteregg__hoja--${tono}\\s*\\{[^}]*var\\(--(follaje|corteza|upeu)-`),
        )
      }
    })

    it('con «reducir movimiento» las hojas no se animan ni se ven', () => {
      expect(css).toMatch(
        /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[^}]*\.easteregg__hoja[^}]*\{[^}]*(animation:\s*none|display:\s*none)/,
      )
    })
  })

  describe('música (YouTube)', () => {
    it('el video queda oculto y diminuto, sin capturar clics', () => {
      const video = regla('.easteregg__musica-video')
      expect(video).toMatch(/position:\s*absolute/)
      expect(video).toMatch(/inline-size:\s*1px/)
      expect(video).toMatch(/block-size:\s*1px/)
      expect(video).toMatch(/opacity:\s*0/)
      expect(video).toMatch(/pointer-events:\s*none/)
    })

    it('el crédito es un texto pequeño y legible, con color de token y enlace subrayado', () => {
      const credito = regla('.easteregg__credito')
      expect(credito).toMatch(/font-size:\s*var\(--texto-sm\)/)
      expect(credito).toMatch(/color:\s*var\(--texto-lectura\)/)
      expect(css).toMatch(/\.easteregg__credito a\s*\{[^}]*text-decoration:\s*underline/)
      expect(css).toMatch(/\.easteregg__credito a:focus-visible\s*\{[^}]*outline:/)
    })

    it('el botón «Reproducir música» es claro: borde y texto de tokens, objetivo táctil cómodo y foco visible', () => {
      const boton = regla('.easteregg__boton-musica')
      expect(boton).toMatch(/color:\s*var\(--texto-lectura\)/)
      expect(boton).toMatch(/min-block-size:\s*(2\.75rem|44px|var\()/)
      expect(boton).toMatch(/border:[^;]*var\(--texto-lectura\)/)
      expect(css).toMatch(/\.easteregg__boton-musica:focus-visible\s*\{[^}]*outline:/)
      expect(css).not.toMatch(/outline:\s*none[^}]*\.easteregg__boton-musica/)
    })
  })

  describe('transición de salida', () => {
    it('al romperse, la capa deja ver lo de abajo: sin fondo propio y sin capturar clics', () => {
      const saliendo = regla('.easteregg--saliendo')
      expect(saliendo).toMatch(/background:\s*transparent/)
      expect(saliendo).toMatch(/pointer-events:\s*none/)
    })

    it('la rotura y sus grietas no capturan clics y llenan la pantalla', () => {
      expect(regla('.easteregg__rotura')).toMatch(/position:\s*absolute/)
      expect(regla('.easteregg__rotura')).toMatch(/pointer-events:\s*none/)
      expect(regla('.easteregg__grietas')).toMatch(/pointer-events:\s*none/)
    })

    it('cada fragmento recorta con su polígono y se mueve, gira y se desvanece con retardo propio', () => {
      const fragmento = regla('.easteregg__fragmento')
      expect(fragmento).toMatch(/clip-path:\s*var\(--fragmento-clip\)/)
      expect(fragmento).toMatch(/background:\s*var\(--tronco-noche\)/)
      expect(fragmento).toMatch(
        /animation:[^;]*easteregg-fragmento[^;]*var\(--fragmento-retardo\)[^;]*both/,
      )
      expect(css).toMatch(
        /@keyframes easteregg-fragmento\s*\{[\s\S]*?transform:[^;]*var\(--fragmento-dx\)[^;]*rotate\(var\(--fragmento-giro\)\)[\s\S]*?opacity:\s*0/,
      )
    })

    it('las grietas son líneas finas y claras de token que se ven un instante', () => {
      expect(css).toMatch(/\.easteregg__grieta\s*\{[^}]*stroke:\s*var\(--texto-lectura\)/)
      expect(css).toMatch(/\.easteregg__grieta\s*\{[^}]*vector-effect:\s*non-scaling-stroke/)
      expect(css).toMatch(/\.easteregg__grietas\s*\{[^}]*animation:[^;]*easteregg-grietas/)
    })

    it('con «reducir movimiento» solo hay un fundido de opacidad', () => {
      expect(regla('.easteregg--fundido')).toMatch(/animation:\s*easteregg-fundido/)
      expect(css).toMatch(/@keyframes easteregg-fundido\s*\{[\s\S]*?opacity:\s*0/)
      expect(css).toMatch(
        /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[^@]*\.easteregg__fragmento[^}]*\{[^}]*animation:\s*none/,
      )
    })

    it('la copia del contenido en cada fragmento se distribuye igual que la capa', () => {
      const copia = regla('.easteregg__copia')
      expect(copia).toMatch(/position:\s*absolute/)
      expect(copia).toMatch(/place-items:\s*center/)
      expect(copia).toMatch(/align-content:\s*center/)
    })
  })
})
