import { describe, expect, it } from 'vitest'
import { TEXTOS_CONTEOS } from './constantes'
import { TEXTOS_BLOQUES_CIFRAS } from './tablero'

// «Sin ubicar» es un dato del contrato que se usa por dentro, pero no se muestra en ninguna parte de la interfaz.
describe('los textos de los conteos', () => {
  it('no mencionan «sin ubicar» ni «vivos»', () => {
    expect(JSON.stringify(TEXTOS_CONTEOS)).not.toMatch(/ubicar|vivo/i)
  })

  it('las tablas de Cifras no traen una columna «sin ubicar»', () => {
    expect(JSON.stringify(TEXTOS_BLOQUES_CIFRAS)).not.toMatch(/ubicar/i)
  })

  it('traen las palabras de la línea única: árbol(es), muerto(s) y en revisión', () => {
    expect(TEXTOS_CONTEOS).toMatchObject({
      arbol: 'árbol',
      arboles: 'árboles',
      muerto: 'muerto',
      muertos: 'muertos',
      enRevision: 'en revisión',
    })
  })
})
