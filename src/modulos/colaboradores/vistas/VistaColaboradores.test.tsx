import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  GRUPOS_DEL_EQUIPO,
  INSTITUCIONES,
  NIVELES_INSTITUCIONALES,
  type GrupoDelEquipo,
  type Institucion,
  type NivelInstitucional,
} from '@/config/colaboradores'
import { TEXTOS_COLABORADORES } from '@/config/constantes'
import { VistaColaboradores } from './VistaColaboradores'

const NIVELES: NivelInstitucional[] = [
  { id: 'a', titulo: 'Nivel A', provisional: false },
  { id: 'b', titulo: 'Nivel B', provisional: true },
]
const LISTA: Institucion[] = [
  { nombre: 'Zeta', logo: 'upeu', enlace: 'https://zeta.example.org/', nivel: 'a' },
  {
    nombre: 'Alfa',
    logo: 'ingenieria-ambiental',
    enlace: null,
    nivel: 'b',
    contornoEnOscuro: true,
  },
  { nombre: 'Beta', logo: 'upeu', enlace: null, nivel: 'a' },
]
const EQUIPO: GrupoDelEquipo[] = [
  {
    id: 'g1',
    titulo: 'Grupo uno',
    formato: 'tarjetas',
    personas: [{ nombre: 'Ana Prueba', cargo: 'Cargo uno' }],
  },
  {
    id: 'g2',
    titulo: 'Grupo dos',
    formato: 'lista',
    personas: [
      { nombre: 'Luis Prueba', cargo: null },
      { nombre: 'Marta Prueba', cargo: null },
    ],
  },
]

const antes = (a: Element, b: Element) =>
  Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)

describe('VistaColaboradores: estructura', () => {
  it('trae el título, la introducción y las dos secciones, en ese orden', () => {
    render(<VistaColaboradores />)
    const titulo = screen.getByRole('heading', { level: 1, name: TEXTOS_COLABORADORES.titulo })
    const introduccion = screen.getByText(TEXTOS_COLABORADORES.introduccion)
    const institucional = screen.getByRole('heading', {
      level: 2,
      name: TEXTOS_COLABORADORES.institucionales,
    })
    const equipo = screen.getByRole('heading', { level: 2, name: TEXTOS_COLABORADORES.equipo })
    expect(antes(titulo, introduccion)).toBe(true)
    expect(antes(introduccion, institucional)).toBe(true)
    expect(antes(institucional, equipo)).toBe(true)
  })

  it('el pie de la sección va al final, tal como se pidió', () => {
    const { container } = render(<VistaColaboradores />)
    const pie = screen.getByText('Hecho por alumnos de la promoción 2026 de Ingeniería Ambiental')
    expect(container.firstElementChild?.lastElementChild).toBe(pie)
  })

  it('no muestra correos ni teléfonos', () => {
    const { container } = render(<VistaColaboradores />)
    expect(container.querySelector('a[href^="mailto:"], a[href^="tel:"]')).toBeNull()
    expect(container).not.toHaveTextContent(/@|\+?\d[\d\s-]{7,}/)
  })
})

describe('VistaColaboradores: colaboradores institucionales', () => {
  it('con los datos reales, los 4 niveles salen en su orden con su subtítulo y sin marca de nivel', () => {
    render(<VistaColaboradores />)
    const regiones = NIVELES_INSTITUCIONALES.map((nivel) =>
      screen.getByRole('region', { name: nivel.titulo }),
    )
    expect(regiones.map((region) => region.querySelector('h3')?.textContent)).toEqual([
      'Universidad',
      'Sostenibilidad',
      'Facultad',
      'Escuela Profesional',
    ])
    regiones
      .slice(1)
      .forEach((region, indice) => expect(antes(regiones[indice], region)).toBe(true))
    for (const region of regiones) expect(region).toHaveAttribute('data-provisional', 'false')
    expect(screen.queryByText(/los niveles son provisionales/i)).toBeNull()
  })

  it('no hay «Operaciones» ni ninguna marca «Provisional» entre los colaboradores institucionales', () => {
    render(<VistaColaboradores />)
    const institucional = screen
      .getByRole('heading', { level: 2, name: TEXTOS_COLABORADORES.institucionales })
      .closest('.colaboradores__seccion') as HTMLElement
    expect(institucional).not.toHaveTextContent(/operaciones/i)
    expect(within(institucional).queryByText(TEXTOS_COLABORADORES.provisional)).toBeNull()
    expect(within(institucional).getAllByRole('heading', { level: 3 })).toHaveLength(4)
  })

  it('cada logo de los datos aparece con su texto alternativo (las dos versiones, claro y oscuro)', () => {
    render(<VistaColaboradores />)
    for (const institucion of INSTITUCIONES) {
      expect(screen.getAllByAltText(institucion.nombre)).toHaveLength(2)
    }
    expect(screen.getAllByAltText('Ingeniería Ambiental UPeU').length).toBeGreaterThan(0)
  })

  it('los niveles y los logos salen en el orden de los datos, no del código', () => {
    render(<VistaColaboradores niveles={NIVELES} instituciones={LISTA} grupos={EQUIPO} />)
    const nivelA = screen.getByRole('region', { name: 'Nivel A' })
    const nivelB = screen.getByRole('region', { name: 'Nivel B' })
    expect(antes(nivelA, nivelB)).toBe(true)
    const nombres = within(nivelA)
      .getAllByRole('listitem')
      .map((item) => item.querySelector('img')?.getAttribute('alt'))
    expect(nombres).toEqual(['Zeta', 'Beta'])
  })

  it('solo el nivel provisional lleva la marca', () => {
    render(<VistaColaboradores niveles={NIVELES} instituciones={LISTA} grupos={EQUIPO} />)
    const nivelA = screen.getByRole('region', { name: 'Nivel A' })
    const nivelB = screen.getByRole('region', { name: 'Nivel B' })
    expect(within(nivelA).queryByText(TEXTOS_COLABORADORES.provisional)).toBeNull()
    expect(within(nivelB).getByText(TEXTOS_COLABORADORES.provisional)).toBeInTheDocument()
    expect(nivelB).toHaveAttribute('data-provisional', 'true')
  })

  it('un logo con enlace abre en pestaña nueva con noopener y avisa a los lectores de pantalla', () => {
    render(<VistaColaboradores niveles={NIVELES} instituciones={LISTA} grupos={EQUIPO} />)
    const enlace = screen.getByRole('link', { name: /^Zeta/ })
    expect(enlace).toHaveAttribute('href', 'https://zeta.example.org/')
    expect(enlace).toHaveAttribute('target', '_blank')
    expect(enlace.getAttribute('rel')).toMatch(/noopener/)
    expect(enlace).toHaveAccessibleName(`Zeta ${TEXTOS_COLABORADORES.nuevaPestana}`)
    expect(screen.getAllByRole('link')).toHaveLength(1)
  })

  it('el logo con contorno en oscuro lleva la clase que lo dibuja con halo', () => {
    const { container } = render(
      <VistaColaboradores niveles={NIVELES} instituciones={LISTA} grupos={EQUIPO} />,
    )
    const conHalo = container.querySelectorAll('.logo-colaborador--contorno')
    expect(conHalo).toHaveLength(1)
    expect(conHalo[0].querySelector('img')).toHaveAttribute('alt', 'Alfa')
  })

  it('un nivel sin instituciones no se muestra', () => {
    render(
      <VistaColaboradores
        niveles={NIVELES}
        instituciones={LISTA.filter((institucion) => institucion.nivel === 'a')}
        grupos={EQUIPO}
      />,
    )
    expect(screen.queryByRole('region', { name: 'Nivel B' })).toBeNull()
  })
})

describe('VistaColaboradores: equipo', () => {
  it('con los datos reales: asesora, luego desarrollo y después el apoyo de campo, en ese orden', () => {
    render(<VistaColaboradores />)
    const regiones = GRUPOS_DEL_EQUIPO.map((grupo) =>
      screen.getByRole('region', { name: grupo.titulo }),
    )
    expect(antes(regiones[0], regiones[1])).toBe(true)
    expect(antes(regiones[1], regiones[2])).toBe(true)
    expect(within(regiones[0]).getAllByRole('listitem')).toHaveLength(1)
    expect(within(regiones[1]).getAllByRole('listitem')).toHaveLength(2)
    expect(within(regiones[2]).getAllByRole('listitem')).toHaveLength(19)
    expect(regiones[2]).toHaveAccessibleName('Levantamiento de campo')
  })

  it('con los datos reales, el equipo trae sus nombres, sin «Nombre por definir» ni «Provisional»', () => {
    render(<VistaColaboradores />)
    const equipo = screen.getByRole('heading', { level: 2, name: TEXTOS_COLABORADORES.equipo })
      .parentElement as HTMLElement
    expect(equipo).not.toHaveTextContent(/nombre por definir/i)
    expect(within(equipo).queryByText(TEXTOS_COLABORADORES.provisional)).toBeNull()
    expect(equipo.querySelector('.colaboradores__marca')).toBeNull()
    expect(within(equipo).getByText('M.Sc. Nataly Carbo Bustinza')).toBeInTheDocument()
    expect(within(equipo).getByText('Docente')).toBeInTheDocument()
    expect(within(equipo).getByText('Cristhian G. Aquino Hermosa')).toBeInTheDocument()
  })

  it('el desarrollo muestra la etiqueta «Deb 1» / «Deb 2» como rótulo pequeño sobre el nombre', () => {
    render(<VistaColaboradores />)
    const desarrollo = within(screen.getByRole('region', { name: 'Desarrollo de la página web' }))
    const tarjetas = desarrollo.getAllByRole('listitem')
    expect(
      tarjetas.map((tarjeta) => tarjeta.querySelector('.persona__etiqueta')?.textContent),
    ).toEqual(['Deb 1', 'Deb 2'])
    expect(tarjetas[0]).toHaveTextContent('Cristhian G. Aquino Hermosa')
    expect(tarjetas[1]).toHaveTextContent('Cristhian H. Cotrado Ancco')
    expect(
      tarjetas[0]
        .querySelector('.persona__etiqueta')
        ?.compareDocumentPosition(tarjetas[0].querySelector('.persona__nombre') as Element),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('una persona sin etiqueta no lleva rótulo', () => {
    const { container } = render(
      <VistaColaboradores niveles={NIVELES} instituciones={LISTA} grupos={EQUIPO} />,
    )
    expect(container.querySelector('.persona__etiqueta')).toBeNull()
  })

  it('el levantamiento de campo sale en 5 tarjetas, cada una con su subtítulo y sus nombres, en orden', () => {
    const { container } = render(<VistaColaboradores />)
    const levantamiento = screen.getByRole('region', { name: 'Levantamiento de campo' })
    expect(
      within(levantamiento).getByText(/identificación taxonómica, medición dasométrica/),
    ).toBeInTheDocument()
    const subgrupos = within(levantamiento).getAllByRole('region')
    expect(subgrupos.map((subgrupo) => subgrupo.querySelector('h4')?.textContent)).toEqual([
      'Grupo 1',
      'Grupo 2',
      'Grupo 3',
      'Grupo 4',
      'Grupo 5',
    ])
    expect(subgrupos.map((subgrupo) => within(subgrupo).getAllByRole('listitem').length)).toEqual([
      3, 4, 4, 3, 5,
    ])
    expect(within(subgrupos[0]).getAllByRole('listitem')[0]).toHaveTextContent(
      'Brenda Allison Peralta Vasquez',
    )
    expect(within(subgrupos[4]).getAllByRole('listitem').at(-1)).toHaveTextContent(
      'Samantha Vilma Casas Gutierrez',
    )
    subgrupos
      .slice(1)
      .forEach((subgrupo, indice) => expect(antes(subgrupos[indice], subgrupo)).toBe(true))
    expect(container.querySelector('.equipo-grupos')).not.toBeNull()
    expect(container).not.toHaveTextContent(/Compañeros que censaron|Apoyo de campo/)
  })

  it('con nombres de los datos, los muestra con su cargo y sin marca', () => {
    render(<VistaColaboradores niveles={NIVELES} instituciones={LISTA} grupos={EQUIPO} />)
    const grupoUno = screen.getByRole('region', { name: 'Grupo uno' })
    expect(within(grupoUno).getByText('Ana Prueba')).toBeInTheDocument()
    expect(within(grupoUno).getByText('Cargo uno')).toBeInTheDocument()
    expect(within(grupoUno).queryByText(TEXTOS_COLABORADORES.provisional)).toBeNull()
  })

  it('el formato «lista» da una lista de nombres, sin tarjetas', () => {
    const { container } = render(
      <VistaColaboradores niveles={NIVELES} instituciones={LISTA} grupos={EQUIPO} />,
    )
    const grupoDos = screen.getByRole('region', { name: 'Grupo dos' })
    expect(grupoDos.querySelector('.persona-tarjeta')).toBeNull()
    expect(within(grupoDos).getByRole('list')).toHaveClass('equipo-lista')
    expect(container.querySelectorAll('.persona-tarjeta')).toHaveLength(1)
  })
})

describe('VistaColaboradores: texto introductorio', () => {
  it('habla de «Esta página web», sin el nombre interno del proyecto', () => {
    expect(TEXTOS_COLABORADORES.introduccion).toBe(
      'Esta página web existe gracias a las instituciones que respaldan el proyecto y a las personas que lo hicieron posible: quienes lo asesoran, quienes desarrollan esta página y quienes recorrieron el campus para registrar y medir cada árbol.',
    )
    expect(JSON.stringify(TEXTOS_COLABORADORES)).not.toMatch(/man[._ -]?ogg/i)
  })
})
