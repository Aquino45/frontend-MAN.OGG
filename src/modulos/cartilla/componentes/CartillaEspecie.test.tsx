import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { NOMBRE_CAMPUS, TEXTOS_CARTILLA, TEXTOS_CONTEOS, TEXTOS_ESTADOS } from '@/config/constantes'
import { arbolCompletoMock } from '@/mocks'
import { arbolesDeVariasEspecies } from '@/compartido/arbolesDePrueba'
import { datosDeEspecie, type DatosEspecie } from '../lib/datosDeEspecie'
import { CartillaEspecie } from './CartillaEspecie'
import type { EstadoConteosDeEspecie } from '../lib/conteosDeEspecie'

const TODOS = arbolesDeVariasEspecies()
const MOLLE = datosDeEspecie(TODOS, 'T-M1', null) as DatosEspecie
const HUARANGO = datosDeEspecie(TODOS, 'T-H1', null) as DatosEspecie

type Ficha = NonNullable<typeof arbolCompletoMock.ficha_especie>

function conFicha(datos: DatosEspecie, cambios: Partial<Ficha> = {}): DatosEspecie {
  return { ...datos, ficha: { ...(arbolCompletoMock.ficha_especie as Ficha), ...cambios } }
}

const HISTORIA = 'Historia de prueba de la especie.'
const CURIOSOS = ['Primer dato curioso.', 'Segundo dato curioso.', 'Tercer dato curioso.']
const FUENTE = [
  'Jamaica Information Service: The Blue Mahoe — https://jis.gov.jm/information/the-blue-mahoe/',
  'Wikipedia: Schinus molle — https://en.wikipedia.org/wiki/Schinus_molle',
  'POWO Kew — https://powo.science.kew.org/taxon/121930-2',
  'Wikipedia: Schinus — https://en.wikipedia.org/wiki/Schinus',
].join('\n')
const SIN_IDENTIFICAR: DatosEspecie = {
  ...MOLLE,
  clave: 'no identificado',
  nombreComun: 'No identificado',
  nombreCientifico: null,
  sinIdentificar: true,
  ficha: null,
}

const CONTEO_MOLLE = { vivos: 57, vivosPublicados: 1, sinUbicar: 56, muertos: 45, enRevision: 2 }
const CON_CONTEO: EstadoConteosDeEspecie = { estado: 'listo', conteo: CONTEO_MOLLE }

describe('CartillaEspecie: encabezado', () => {
  it('es la ficha de la especie: nombre común, científico en cursiva y «N árboles (N muertos)» del campus', () => {
    const { container } = render(<CartillaEspecie especie={MOLLE} conteos={CON_CONTEO} />)
    expect(screen.getByRole('article', { name: 'Molle' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Molle' })).toBeInTheDocument()
    expect(container.querySelector('em')).toHaveTextContent('Schinus molle')
    expect(
      screen.getByText(`102 árboles (45 muertos) · ${NOMBRE_CAMPUS}`, {
        selector: '.cartilla__sector',
      }),
    ).toBeInTheDocument()
  })

  it('con un árbol concreto muestra su código por ubicación justo debajo del nombre científico', () => {
    const { container } = render(<CartillaEspecie especie={MOLLE} codigoArbol="S01-A001" />)
    const cientifico = container.querySelector('.encabezado-arbol__cientifico') as HTMLElement
    const codigo = screen.getByText('S01-A001')
    expect(codigo).toHaveClass('encabezado-arbol__codigo')
    expect(cientifico.nextElementSibling).toBe(codigo)
  })

  it('sin un árbol concreto (ficha solo de la especie) no muestra ningún código', () => {
    const { container } = render(<CartillaEspecie especie={MOLLE} />)
    expect(container.querySelector('.encabezado-arbol__codigo')).toBeNull()
  })

  it('el título recibe el foco por programa (refTitulo) sin ser interactivo', () => {
    render(<CartillaEspecie especie={MOLLE} />)
    expect(screen.getByRole('heading', { name: 'Molle' })).toHaveAttribute('tabindex', '-1')
  })

  it('una especie sin nombres dice «Sin dato»', () => {
    const sinNombre = { ...MOLLE, nombreComun: null, nombreCientifico: null }
    render(<CartillaEspecie especie={sinNombre} />)
    expect(screen.getAllByText(TEXTOS_CARTILLA.sinDato).length).toBeGreaterThanOrEqual(1)
  })
})

describe('CartillaEspecie: franja con el total', () => {
  it('sin muertos la franja dice solo «N árboles · campus», con singular correcto', () => {
    render(
      <CartillaEspecie
        especie={MOLLE}
        conteos={{ estado: 'listo', conteo: { ...CONTEO_MOLLE, vivos: 1, muertos: 0 } }}
      />,
    )
    expect(screen.getByText(`1 árbol · ${NOMBRE_CAMPUS}`)).toBeInTheDocument()
  })

  it('nunca dice «ejemplares» ni «sin ubicar» en la franja', () => {
    const { container } = render(<CartillaEspecie especie={MOLLE} conteos={CON_CONTEO} />)
    expect(container.querySelector('.cartilla__franja')).not.toHaveTextContent(/ejemplares|ubicar/i)
  })
})

describe('CartillaEspecie: conteos de /conteos', () => {
  it('las líneas de la especie: «N árboles (N muertos)» y «N en revisión»', () => {
    render(<CartillaEspecie especie={MOLLE} conteos={CON_CONTEO} />)
    const lineas = screen.getByRole('list', { name: TEXTOS_CONTEOS.grupo })
    expect(
      within(lineas)
        .getAllByRole('listitem')
        .map((linea) => linea.textContent),
    ).toEqual(['102 árboles (45 muertos)', '2 en revisión'])
  })

  it('sin muertos ni árboles en revisión: solo «N árboles», sin paréntesis', () => {
    render(
      <CartillaEspecie
        especie={MOLLE}
        conteos={{ estado: 'listo', conteo: { ...CONTEO_MOLLE, muertos: 0, enRevision: 0 } }}
      />,
    )
    expect(screen.queryByText(/en revisión/)).toBeNull()
    expect(screen.getByText('57 árboles')).toBeInTheDocument()
    expect(screen.queryByText(/muert|ubicar/)).toBeNull()
  })

  it('mientras cargan los conteos no hay números de ejemplares ni líneas', () => {
    render(<CartillaEspecie especie={MOLLE} conteos={{ estado: 'cargando' }} />)
    expect(screen.queryByRole('list', { name: TEXTOS_CONTEOS.grupo })).toBeNull()
    expect(screen.queryByText(/ejemplares|árboles? \(|· /)).toBeNull()
    expect(screen.getByText(NOMBRE_CAMPUS)).toBeInTheDocument()
  })

  it('si /conteos falla: el error compartido con «Reintentar» solo de los conteos; lo demás sigue', () => {
    const alReintentar = vi.fn()
    render(
      <CartillaEspecie
        especie={MOLLE}
        conteos={{ estado: 'error' }}
        onReintentarConteos={alReintentar}
      />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent(TEXTOS_CONTEOS.error)
    fireEvent.click(screen.getByRole('button', { name: TEXTOS_ESTADOS.reintentar }))
    expect(alReintentar).toHaveBeenCalledOnce()
    expect(screen.getByRole('region', { name: TEXTOS_CARTILLA.altura })).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: TEXTOS_CONTEOS.grupo })).toBeNull()
  })

  it('una especie sin filas en /conteos no muestra líneas', () => {
    render(<CartillaEspecie especie={MOLLE} conteos={{ estado: 'listo', conteo: null }} />)
    expect(screen.queryByRole('list', { name: TEXTOS_CONTEOS.grupo })).toBeNull()
  })

  it('los promedios de altura no cambian con los conteos', () => {
    const { rerender } = render(<CartillaEspecie especie={MOLLE} conteos={CON_CONTEO} />)
    const bloque = () => screen.getByRole('region', { name: TEXTOS_CARTILLA.altura }).textContent
    const antes = bloque()
    rerender(<CartillaEspecie especie={MOLLE} conteos={{ estado: 'cargando' }} />)
    expect(bloque()).toBe(antes)
  })
})

describe('CartillaEspecie: alturas', () => {
  it('muestra promedio, mínima y máxima calculadas, y cuántos árboles se midieron', () => {
    render(<CartillaEspecie especie={MOLLE} />)
    const bloque = screen.getByRole('region', { name: TEXTOS_CARTILLA.altura })
    expect(within(bloque).getByText('11.0 m')).toBeInTheDocument()
    expect(within(bloque).getByText('10.0 m')).toBeInTheDocument()
    expect(within(bloque).getByText('12.0 m')).toBeInTheDocument()
    expect(within(bloque).getByText('Medido en 2 árboles')).toBeInTheDocument()
    expect(within(bloque).getByText(TEXTOS_CARTILLA.alturaPromedio)).toBeInTheDocument()
    expect(within(bloque).getByText(TEXTOS_CARTILLA.alturaMinima)).toBeInTheDocument()
    expect(within(bloque).getByText(TEXTOS_CARTILLA.alturaMaxima)).toBeInTheDocument()
  })

  it('una especie sin medidas dice «Sin dato», no cero', () => {
    render(<CartillaEspecie especie={HUARANGO} />)
    const bloque = screen.getByRole('region', { name: TEXTOS_CARTILLA.altura })
    expect(within(bloque).getAllByText(TEXTOS_CARTILLA.sinDato).length).toBeGreaterThanOrEqual(1)
    expect(within(bloque).queryByText(/0\.0 m/)).toBeNull()
  })
})

describe('CartillaEspecie: CO₂', () => {
  it('muestra el total de la especie y los árboles sin dato, sin nada de «simulado»', () => {
    render(<CartillaEspecie especie={MOLLE} />)
    const bloque = screen.getByRole('region', { name: TEXTOS_CARTILLA.co2Almacenado })
    expect(within(bloque).getByText('150')).toBeInTheDocument()
    expect(within(bloque).getByText('1 árbol sin dato de CO₂ no se suma')).toBeInTheDocument()
    expect(bloque).not.toHaveTextContent(/simulad/i)
    expect(bloque.querySelector('.bloque-co2__simulado')).toBeNull()
  })

  it('en toda la cartilla no aparece «simulado» aunque la API lo marque en los árboles', () => {
    const { container } = render(<CartillaEspecie especie={MOLLE} />)
    expect(container).not.toHaveTextContent(/simulad/i)
  })

  it('sin CO₂ en ningún árbol dice «Sin dato»', () => {
    render(<CartillaEspecie especie={HUARANGO} />)
    const bloque = screen.getByRole('region', { name: TEXTOS_CARTILLA.co2Almacenado })
    expect(within(bloque).getByText(TEXTOS_CARTILLA.sinDato)).toBeInTheDocument()
  })
})

describe('CartillaEspecie: historia y datos curiosos', () => {
  const completa = () =>
    conFicha(MOLLE, { historia: HISTORIA, datos_curiosos: CURIOSOS, fuente: FUENTE })

  it('con ficha muestra la historia de la API, sin su fuente debajo y sin marca provisional', () => {
    const { container } = render(<CartillaEspecie especie={completa()} />)
    const bloque = screen.getByRole('region', { name: TEXTOS_CARTILLA.historia })
    expect(within(bloque).getByText(HISTORIA)).toBeInTheDocument()
    expect(within(bloque).queryByText(/Fuentes?:/)).toBeNull()
    expect(within(bloque).queryByText(TEXTOS_CARTILLA.provisional)).toBeNull()
    expect(container.querySelector('[data-provisional="true"]')).toBeNull()
  })

  it('los datos curiosos van como lista, uno por elemento', () => {
    render(<CartillaEspecie especie={completa()} />)
    const bloque = screen.getByRole('region', { name: TEXTOS_CARTILLA.datosCuriosos })
    const items = within(within(bloque).getByRole('list')).getAllByRole('listitem')
    expect(items.map((item) => item.textContent)).toEqual(CURIOSOS)
    expect(within(bloque).queryByText(/Fuentes?:/)).toBeNull()
    expect(within(bloque).queryByText(TEXTOS_CARTILLA.provisional)).toBeNull()
  })

  it('las fuentes salen una sola vez, al final, solo con el nombre del sitio y sin duplicados', () => {
    const { container } = render(<CartillaEspecie especie={completa()} />)
    const fuentes = screen.getByRole('region', { name: TEXTOS_CARTILLA.fuentes })
    expect(fuentes).toHaveTextContent(/^Fuentes: Jamaica Information Service, Wikipedia, Kew POWO/)
    expect(within(fuentes).getAllByRole('link')).toHaveLength(3)
    expect(container.querySelectorAll('.texto-especie__fuente')).toHaveLength(0)
    expect(container).not.toHaveTextContent(/The Blue Mahoe|https?:\/\//)
    expect(container.querySelector('article')?.lastElementChild).toBe(fuentes)
  })

  it('cada nombre es un enlace a su URL, en pestaña nueva, con noopener y aviso para lectores de pantalla', () => {
    render(<CartillaEspecie especie={completa()} />)
    const enlace = screen.getByRole('link', { name: /^Jamaica Information Service/ })
    expect(enlace).toHaveAttribute('href', 'https://jis.gov.jm/information/the-blue-mahoe/')
    expect(enlace).toHaveAttribute('target', '_blank')
    expect(enlace.getAttribute('rel')).toMatch(/noopener/)
    expect(enlace).toHaveAccessibleName(
      `Jamaica Information Service ${TEXTOS_CARTILLA.fuenteNuevaPestana}`,
    )
    expect(screen.getByRole('link', { name: /^Wikipedia/ })).toHaveAttribute(
      'href',
      'https://en.wikipedia.org/wiki/Schinus_molle',
    )
  })

  it('sin contenido real (pendiente) o «No identificado» no hay «Fuentes»', () => {
    const { rerender } = render(<CartillaEspecie especie={MOLLE} />)
    expect(screen.queryByRole('region', { name: TEXTOS_CARTILLA.fuentes })).toBeNull()
    rerender(<CartillaEspecie especie={conFicha(SIN_IDENTIFICAR, { historia: HISTORIA })} />)
    expect(screen.queryByRole('region', { name: TEXTOS_CARTILLA.fuentes })).toBeNull()
    rerender(<CartillaEspecie especie={conFicha(MOLLE, { historia: null, datos_curiosos: [] })} />)
    expect(screen.queryByRole('region', { name: TEXTOS_CARTILLA.fuentes })).toBeNull()
  })

  it('el dato curioso suelto (dato_curioso) ya no se usa', () => {
    render(
      <CartillaEspecie
        especie={conFicha(MOLLE, { dato_curioso: 'Texto suelto.', datos_curiosos: [] })}
      />,
    )
    expect(screen.queryByText('Texto suelto.')).toBeNull()
  })

  it('una especie identificada sin ficha deja ambas secciones en «Pendiente de redactar»', () => {
    const { container } = render(<CartillaEspecie especie={MOLLE} />)
    for (const titulo of [TEXTOS_CARTILLA.historia, TEXTOS_CARTILLA.datosCuriosos]) {
      const bloque = screen.getByRole('region', { name: titulo })
      expect(within(bloque).getByText(TEXTOS_CARTILLA.pendienteDeRedactar)).toBeInTheDocument()
      expect(within(bloque).getByText(TEXTOS_CARTILLA.provisional)).toBeInTheDocument()
    }
    expect(container.querySelectorAll('[data-provisional="true"]')).toHaveLength(2)
  })

  it('con ficha sin historia (null) solo la historia queda pendiente', () => {
    render(
      <CartillaEspecie especie={conFicha(MOLLE, { historia: null, datos_curiosos: CURIOSOS })} />,
    )
    const historia = screen.getByRole('region', { name: TEXTOS_CARTILLA.historia })
    expect(within(historia).getByText(TEXTOS_CARTILLA.pendienteDeRedactar)).toBeInTheDocument()
    const curiosos = screen.getByRole('region', { name: TEXTOS_CARTILLA.datosCuriosos })
    expect(within(curiosos).queryByText(TEXTOS_CARTILLA.pendienteDeRedactar)).toBeNull()
  })

  it('con ficha sin datos curiosos ([]) solo los datos curiosos quedan pendientes', () => {
    render(
      <CartillaEspecie especie={conFicha(MOLLE, { historia: HISTORIA, datos_curiosos: [] })} />,
    )
    const curiosos = screen.getByRole('region', { name: TEXTOS_CARTILLA.datosCuriosos })
    expect(within(curiosos).getByText(TEXTOS_CARTILLA.pendienteDeRedactar)).toBeInTheDocument()
    expect(within(curiosos).queryByRole('list')).toBeNull()
    const historia = screen.getByRole('region', { name: TEXTOS_CARTILLA.historia })
    expect(within(historia).getByText(HISTORIA)).toBeInTheDocument()
  })

  it('«No identificado» no tiene secciones de historia ni de datos curiosos', () => {
    const { container } = render(<CartillaEspecie especie={SIN_IDENTIFICAR} />)
    expect(screen.queryByRole('region', { name: TEXTOS_CARTILLA.historia })).toBeNull()
    expect(screen.queryByRole('region', { name: TEXTOS_CARTILLA.datosCuriosos })).toBeNull()
    expect(screen.queryByText(TEXTOS_CARTILLA.historia)).toBeNull()
    expect(screen.queryByText(TEXTOS_CARTILLA.datosCuriosos)).toBeNull()
    expect(container).not.toHaveTextContent(TEXTOS_CARTILLA.pendienteDeRedactar)
    expect(container.querySelector('[data-provisional="true"]')).toBeNull()
  })

  it('«No identificado» oculta las secciones aunque llegue una ficha con texto', () => {
    const conTexto = conFicha(SIN_IDENTIFICAR, { historia: HISTORIA, datos_curiosos: CURIOSOS })
    render(<CartillaEspecie especie={conTexto} />)
    expect(screen.queryByText(HISTORIA)).toBeNull()
    expect(screen.queryByRole('region', { name: TEXTOS_CARTILLA.datosCuriosos })).toBeNull()
  })
})

describe('CartillaEspecie: ya no hay nada por árbol', () => {
  it('no muestra código, estado, DAP, copa, ubicación, observaciones ni cápsulas', () => {
    const { container } = render(
      <CartillaEspecie especie={conFicha(MOLLE, { datos_curiosos: ['Un dato.'] })} />,
    )
    expect(container).not.toHaveTextContent(/T-M\d|S01-/)
    expect(container).not.toHaveTextContent(
      /\bDAP\b|\bCopa\b|Estado:|Estado de conservación|Observaciones|UTM/,
    )
    expect(screen.queryByText('Sobre este árbol')).toBeNull()
    expect(screen.queryByText('Destacado')).toBeNull()
    expect(screen.queryAllByRole('button')).toHaveLength(0)
    expect(container.querySelector('.chip-estado, .capsula, .indicadores-arbol')).toBeNull()
  })
})
