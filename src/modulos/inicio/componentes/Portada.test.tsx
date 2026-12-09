import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { ID_TITULO_ESPECIES, NOMBRE_CAMPUS, RUTAS, TEXTOS_INICIO } from '@/config/constantes'
import { Portada } from './Portada'

const ARBOLES_DE_PRUEBA = { deCampo: 12, deEjemplo: 0 }

function verPortada(
  cantidadSectores: number | null,
  arboles: { deCampo: number; deEjemplo: number } | null = ARBOLES_DE_PRUEBA,
) {
  return render(
    <MemoryRouter>
      <Portada cantidadSectores={cantidadSectores} arboles={arboles} />
    </MemoryRouter>,
  )
}

describe('Portada', () => {
  it('el antetítulo lleva el campus, la ciudad y la cantidad de sectores que llega por props', () => {
    verPortada(7)
    expect(
      screen.getByText(
        `${NOMBRE_CAMPUS} · ${TEXTOS_INICIO.ciudad} · 7 ${TEXTOS_INICIO.sectorPlural}`,
      ),
    ).toBeInTheDocument()
  })

  it('con un solo sector usa el singular', () => {
    verPortada(1)
    expect(screen.getByText(/· 1 sector$/)).toBeInTheDocument()
  })

  it('sin la cantidad (cargando) el antetítulo no trae ningún número', () => {
    const { container } = verPortada(null)
    const antetitulo = container.querySelector('.inicio-portada__antetitulo')
    expect(antetitulo).toHaveTextContent(`${NOMBRE_CAMPUS} · ${TEXTOS_INICIO.ciudad}`)
    expect(antetitulo?.textContent).not.toMatch(/\d/)
    expect(antetitulo?.textContent).not.toContain(TEXTOS_INICIO.sectorPlural)
  })

  it('tiene el único h1, con la segunda parte en un span de acento', () => {
    const { container } = verPortada(5)
    const titulos = screen.getAllByRole('heading', { level: 1 })
    expect(titulos).toHaveLength(1)
    expect(titulos[0]).toHaveTextContent(
      `${TEXTOS_INICIO.tituloPortada}${TEXTOS_INICIO.tituloPortadaAcento}`,
    )
    const acento = container.querySelector('h1 span')
    expect(acento).toHaveTextContent(TEXTOS_INICIO.tituloPortadaAcento)
  })

  it('muestra la frase y el enlace principal al mapa con una flecha decorativa', () => {
    const { container } = verPortada(5)
    expect(screen.getByText(TEXTOS_INICIO.frasePortada)).toBeInTheDocument()
    const enlace = screen.getByRole('link', { name: TEXTOS_INICIO.explorarMapa })
    expect(enlace).toHaveAttribute('href', RUTAS.mapa)
    expect(enlace.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelector('svg.arbol-animado__svg')).toBeNull()
  })

  it('la foto del campus es decorativa y ocupa el banner', () => {
    const { container } = verPortada(5)
    const foto = container.querySelector('img.inicio-portada__foto')
    expect(foto).toHaveAttribute('alt', '')
    expect(foto?.getAttribute('src')).toMatch(/fondo-upeu/)
  })

  it('el contador suma los árboles que llegan por props', () => {
    verPortada(5, { deCampo: 7, deEjemplo: 0 })
    const contador = screen.getByRole('group', { name: TEXTOS_INICIO.contadorArboles })
    expect(contador).toHaveTextContent('7')
    expect(contador).not.toHaveTextContent(TEXTOS_INICIO.contadorDetalle.deEjemplo)
  })

  it('con árboles de ejemplo el contador los separa de los de campo', () => {
    verPortada(5, { deCampo: 7, deEjemplo: 3 })
    const contador = screen.getByRole('group', { name: TEXTOS_INICIO.contadorArboles })
    expect(contador).toHaveTextContent('10')
    expect(contador).toHaveTextContent(
      `7 ${TEXTOS_INICIO.contadorDetalle.deCampo} · 3 ${TEXTOS_INICIO.contadorDetalle.deEjemplo}`,
    )
  })

  it('sin datos (cargando o con error) el contador no inventa un número', () => {
    verPortada(null, null)
    const contador = screen.getByRole('group', { name: TEXTOS_INICIO.contadorArboles })
    expect(contador.querySelector('.inicio-portada__contador-valor')).toHaveAttribute(
      'aria-busy',
      'true',
    )
    expect(contador.textContent).not.toMatch(/\d/)
  })

  it('el enlace principal es el botón del sistema con forma de píldora', () => {
    verPortada(5)
    const enlace = screen.getByRole('link', { name: TEXTOS_INICIO.explorarMapa })
    expect(enlace).toHaveClass('boton', 'boton--pildora')
  })

  it('trae «Ver especies por zona» como botón secundario que apunta al bloque de especies', () => {
    verPortada(5)
    const ancla = screen.getByRole('link', { name: TEXTOS_INICIO.verEspecies })
    expect(ancla).toHaveClass('boton', 'boton--secundario')
    expect(ancla).not.toHaveClass('boton--pildora')
    expect(ancla).toHaveAttribute('href', `#${ID_TITULO_ESPECIES}`)
  })

  it('al pulsar «Ver especies por zona» el foco pasa al título del bloque', () => {
    verPortada(5)
    const titulo = document.createElement('h2')
    titulo.id = ID_TITULO_ESPECIES
    titulo.tabIndex = -1
    document.body.append(titulo)
    fireEvent.click(screen.getByRole('link', { name: TEXTOS_INICIO.verEspecies }))
    expect(titulo).toHaveFocus()
    titulo.remove()
  })

  it('el principal sigue primero y hay un solo botón por objetivo', () => {
    const { container } = verPortada(5)
    const botones = container.querySelectorAll('.inicio-portada__acciones a')
    expect([...botones].map((b) => b.textContent)).toEqual([
      TEXTOS_INICIO.explorarMapa,
      TEXTOS_INICIO.verEspecies,
    ])
  })
})
