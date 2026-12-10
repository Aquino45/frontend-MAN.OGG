// Textos y constantes de la página de Cifras (general y por especie). Aparte de constantes.ts para no
// pasar del largo razonable de un archivo; las reglas son las mismas: ningún número va escrito aquí,
// todos salen de la API.

export const TEXTOS_BLOQUES_CIFRAS = {
  intro:
    'Cifras del campus y de cada especie: los conteos salen de la API y los promedios, de sus árboles.',
  resumen: {
    titulo: 'Resumen',
    arboles: 'Árboles',
    especies: 'Especies',
    sectores: 'Sectores',
  },
  sector: {
    titulo: 'Distribución por sector',
    arboles: {
      titulo: 'Árboles por sector',
      descripcion: 'Árboles de cada sector: vivos y, entre paréntesis, los muertos',
      columna: 'Sector',
      valor: 'Árboles',
    },
    especies: {
      titulo: 'Especies por sector',
      descripcion: 'Especies distintas de cada sector',
      columna: 'Sector',
      valor: 'Especies',
    },
  },
  especie: {
    titulo: 'Por especie',
    ejemplares: {
      titulo: 'Árboles por especie',
      descripcion: 'Árboles de cada especie: vivos y, entre paréntesis, los muertos',
      columna: 'Especie',
      valor: 'Árboles',
      enRevision: 'En revisión',
      sinEspecie: '{n} árboles sin especie identificada no aparecen',
      sinEspecieUno: '1 árbol sin especie identificada no aparece',
    },
    altura: {
      titulo: 'Altura por especie',
      descripcion: 'Altura promedio de los árboles medidos, con su mínimo y su máximo',
      columna: 'Especie',
      promedio: 'Promedio',
      minimo: 'Mínimo',
      maximo: 'Máximo',
      medidos: 'Árboles medidos',
      rango: 'mín. {minimo}, máx. {maximo}',
    },
    co2: {
      titulo: 'CO₂ almacenado por especie',
      descripcion: 'CO₂ almacenado en total por cada especie',
      columna: 'Especie',
      total: 'CO₂ total',
      sinDato: 'Árboles sin dato',
      // Aviso bajo el gráfico: los árboles sin CO₂ no entran a la suma
      sinDatoNota: '{n} árboles sin dato de CO₂ no se suman',
      sinDatoNotaUno: '1 árbol sin dato de CO₂ no se suma',
    },
  },
  tablaConDesplazamiento: 'Tabla (se desplaza hacia los lados en pantallas angostas)',
  sinDato: 'Sin dato',
} as const

// CUÁNTOS BLOQUES TIENE EL ESQUELETO MIENTRAS CARGAN LAS CIFRAS (SOLO LA FORMA, SIN NÚMEROS)
export const BLOQUES_ESQUELETO_TABLERO = 4
