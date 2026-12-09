// Textos de la cartilla de especie que se arman con un número.

const plural = (cantidad: number, singular: string, varios: string) =>
  `${cantidad} ${cantidad === 1 ? singular : varios}`

export const textoEjemplares = (cantidad: number) => plural(cantidad, 'ejemplar', 'ejemplares')

export const textoMedidos = (cantidad: number) =>
  `Medido en ${plural(cantidad, 'árbol', 'árboles')}`

export const textoSinCo2 = (cantidad: number) =>
  `${plural(cantidad, 'árbol', 'árboles')} sin dato de CO₂ ${cantidad === 1 ? 'no se suma' : 'no se suman'}`
