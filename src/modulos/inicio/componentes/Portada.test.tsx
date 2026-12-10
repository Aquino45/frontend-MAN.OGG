import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ID_TITULO_ESPECIES, NOMBRE_CAMPUS, RUTAS, TEXTOS_INICIO } from '@/config/constantes'
import { Portada } from './Portada'

function verPortada(cantidadSectores: number | null) {
  return render(
    <MemoryRouter>
      <Portada cantidadSectores={cantidadSectores} />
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

  it('el título es «Biblioteca de árboles», con «árboles» en el acento, y el subtexto el nuevo', () => {
    const { container } = verPortada(5)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Biblioteca de árboles')
    expect(container.querySelector('h1 .inicio-portada__acento')?.textContent).toBe('árboles')
    expect(container.querySelector('.inicio-portada__frase')?.textContent).toBe(
      'Explora el campus de la UPeU árbol por árbol: conoce sus especies, su historia y cuánto CO₂ almacenan.',
    )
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

  it('ya no lleva la insignia «Especies registradas» ni su número, con datos o sin ellos', () => {
    const { container, unmount } = verPortada(5)
    expect(screen.queryByRole('group')).toBeNull()
    expect(container).not.toHaveTextContent(/especies registradas/i)
    expect(container.querySelector('[class*="contador"]')).toBeNull()
    unmount()
    const sinDatos = verPortada(null)
    expect(sinDatos.container.querySelector('[class*="contador"]')).toBeNull()
  })

  it('la portada sigue teniendo el h1, la frase y los dos botones, sin hueco: el texto es lo primero sobre la foto', () => {
    const { container } = verPortada(5)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByText(TEXTOS_INICIO.frasePortada)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: TEXTOS_INICIO.explorarMapa })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: TEXTOS_INICIO.verEspecies })).toBeInTheDocument()
    const hijos = [...(container.querySelector('.inicio-portada')?.children ?? [])]
    expect(hijos.map((hijo) => hijo.className.split(' ')[0])).toEqual([
      'inicio-portada__foto',
      'inicio-portada__contenido',
    ])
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

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('el principal sigue primero y hay un solo botón por objetivo', () => {
    const { container } = verPortada(5)
    const botones = container.querySelectorAll('.inicio-portada__acciones a')
    expect([...botones].map((b) => b.textContent)).toEqual([
      TEXTOS_INICIO.explorarMapa,
      TEXTOS_INICIO.verEspecies,
    ])
  })

  it('muestra el acceso al panel administrativo solo cuando VITE_URL_PANEL está configurado', () => {
    vi.stubEnv('VITE_URL_PANEL', '')
    const sinPanel = verPortada(5)
    expect(screen.queryByRole('link', { name: TEXTOS_INICIO.accesoPanel })).toBeNull()
    sinPanel.unmount()

    vi.stubEnv('VITE_URL_PANEL', 'https://panel.prueba.invalid/panel-censo/')
    verPortada(5)
    const enlace = screen.getByRole('link', { name: TEXTOS_INICIO.accesoPanel })
    expect(enlace).toHaveAttribute('href', 'https://panel.prueba.invalid/panel-censo/')
  })
})
