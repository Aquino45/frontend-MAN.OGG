import { describe, expect, it } from 'vitest'
import { fuentesDeFicha } from './fuentesDeFicha'

describe('fuentesDeFicha', () => {
  it('«Sitio: Título — URL» da el nombre antes de los dos puntos y la URL', () => {
    expect(
      fuentesDeFicha(
        'Jamaica Information Service: The Blue Mahoe — https://jis.gov.jm/information/symbols/the-blue-mahoe/',
      ),
    ).toEqual([
      {
        nombre: 'Jamaica Information Service',
        url: 'https://jis.gov.jm/information/symbols/the-blue-mahoe/',
      },
    ])
  })

  it('«Título — URL» sin dos puntos usa el dominio: la tabla de nombres amigables', () => {
    const fuentes = fuentesDeFicha(
      [
        'POWO Kew — https://powo.science.kew.org/taxon/121930-2',
        'Gestión del bosque seco — https://www.serfor.gob.pe/portal/bosque-seco',
        'Ficha de la especie — https://www.mobot.org/ficha',
        'Entrada — https://es.wikipedia.org/wiki/Algarrobo',
      ].join('\n'),
    )
    expect(fuentes.map((fuente) => fuente.nombre)).toEqual([
      'Kew POWO',
      'SERFOR',
      'Missouri Botanical Garden',
      'Wikipedia',
    ])
  })

  it('un dominio desconocido va sin «www.» y sin ruta', () => {
    expect(fuentesDeFicha('Un artículo — https://www.sitio-raro.example.org/a/b?c=1')).toEqual([
      { nombre: 'sitio-raro.example.org', url: 'https://www.sitio-raro.example.org/a/b?c=1' },
    ])
  })

  it('los títulos con dos puntos propios no cambian el nombre si el dominio es conocido', () => {
    expect(
      fuentesDeFicha(
        'Wikipedia: Schinus molle: el molle — https://en.wikipedia.org/wiki/Schinus_molle',
      ),
    ).toEqual([{ nombre: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Schinus_molle' }])
  })

  it('no repite un nombre, sin importar mayúsculas ni el orden «POWO Kew» / «Kew POWO»', () => {
    const fuentes = fuentesDeFicha(
      [
        'Wikipedia: Schinus — https://en.wikipedia.org/wiki/Schinus',
        'POWO Kew: Schinus — https://powo.science.kew.org/taxon/1905-1',
        'wikipedia: Molle — https://es.wikipedia.org/wiki/Molle',
        'Kew POWO — https://powo.science.kew.org/taxon/2',
      ].join('\n'),
    )
    expect(fuentes.map((fuente) => fuente.nombre)).toEqual(['Wikipedia', 'Kew POWO'])
    expect(fuentes[0].url).toBe('https://en.wikipedia.org/wiki/Schinus')
  })

  it('sin URL válida queda el nombre sin enlace; una URL que no es http(s) no se enlaza', () => {
    expect(fuentesDeFicha('INIA: Manual técnico de algarrobo')).toEqual([
      { nombre: 'INIA', url: null },
    ])
    expect(fuentesDeFicha('Sitio: Título — javascript:alert(1)')).toEqual([
      { nombre: 'Sitio', url: null },
    ])
  })

  it('sin fuente, vacía o con líneas en blanco no hay nada', () => {
    expect(fuentesDeFicha(null)).toEqual([])
    expect(fuentesDeFicha('')).toEqual([])
    expect(fuentesDeFicha('  \n \n')).toEqual([])
  })

  it('acepta también la raya corta y los saltos de línea de Windows', () => {
    const fuentes = fuentesDeFicha(
      'Mongabay: eucalipto – https://es.mongabay.com/a\r\nPurdue: Loquat - https://www.hort.purdue.edu/x',
    )
    expect(fuentes.map((fuente) => fuente.nombre)).toEqual(['Mongabay', 'Purdue'])
    expect(fuentes[0].url).toBe('https://es.mongabay.com/a')
    expect(fuentes[1].url).toBe('https://www.hort.purdue.edu/x')
  })
})
