// Textos y constantes de la página de Cifras (general y por especie). Aparte de constantes.ts para no
// pasar del largo razonable de un archivo; las reglas son las mismas: ningún número va escrito aquí,
// todos salen de la API.

// CUÁNTAS ESPECIES ENTRAN EN CADA GRÁFICO POR ESPECIE
export const ESPECIES_EN_EL_TOP = 10

// DÓNDE SE CORTAN LOS TRAMOS DE LA DISTRIBUCIÓN DE ALTURAS (metros, de menor a mayor)
export const LIMITES_TRAMOS_ALTURA_M = [3, 6, 9, 12, 15] as const

export const TEXTOS_BLOQUES_CIFRAS = {
  intro:
    'Cifras del campus y de cada especie: los conteos salen de la API y los promedios, de sus árboles.',
  resumen: {
    titulo: 'Resumen',
    arboles: 'Árboles',
    especies: 'Especies',
    sectores: 'Sectores',
  },
  // Dona de vivos, muertos y en revisión de todo el campus
  proporcion: {
    titulo: 'Estado de los árboles',
    descripcion: 'Árboles del campus vivos, muertos y en revisión',
    columna: 'Estado',
    valor: 'Árboles',
    porcentaje: 'Porcentaje',
    vivos: 'Vivos',
    muertos: 'Muertos',
    enRevision: 'En revisión',
    // Aviso bajo la dona: el total del resumen son vivos + muertos
    notaRevision: 'Los {n} en revisión no cuentan en el total de árboles del resumen',
    notaRevisionUno: 'El árbol en revisión no cuenta en el total de árboles del resumen',
    porcentajeTexto: '{n} %',
    leyenda: '{estado}: {n} ({porcentaje} %)',
    alternativa:
      'Gráfico de dona: {vivos} vivos ({pctVivos} %), {muertos} muertos ({pctMuertos} %) y {enRevision} en revisión ({pctRevision} %).',
  },
  // Cuántos árboles hay en cada tramo de altura
  alturas: {
    titulo: 'Distribución de alturas',
    descripcion: 'Árboles publicados en el mapa con altura medida, por tramo',
    columna: 'Altura',
    valor: 'Árboles',
    menosDe: 'Menos de {hasta} m',
    entre: '{desde} a menos de {hasta} m',
    desde: '{desde} m o más',
    soloPublicados: 'Solo árboles publicados en el mapa',
    sinMedida: '{n} árboles sin altura medida no aparecen',
    sinMedidaUno: '1 árbol sin altura medida no aparece',
  },
  sector: {
    titulo: 'Distribución por sector',
    arboles: {
      titulo: 'Árboles por sector',
      descripcion: 'Árboles de cada sector: vivos y, entre paréntesis, los muertos',
      columna: 'Sector',
      valor: 'Árboles',
      vivos: 'Vivos',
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
    // La fila que va debajo del Top sin competir en él
    fueraDelRanking: 'No identificado (fuera del ranking)',
    // Lo que el texto alternativo añade sobre esa fila
    alternativaAparte: 'Aparte, {etiqueta}: {texto}.',
    ejemplares: {
      titulo: `Top ${ESPECIES_EN_EL_TOP} por número de árboles`,
      descripcion: 'Árboles de cada especie: vivos y, entre paréntesis, los muertos',
      columna: 'Especie',
      valor: 'Árboles',
      enRevision: 'En revisión',
      sinEspecie: '{n} árboles sin especie identificada no aparecen',
      sinEspecieUno: '1 árbol sin especie identificada no aparece',
    },
    altura: {
      titulo: `Top ${ESPECIES_EN_EL_TOP} por altura promedio`,
      descripcion: 'Altura promedio de los árboles medidos, con su mínimo y su máximo',
      columna: 'Especie',
      promedio: 'Promedio',
      minimo: 'Mínimo',
      maximo: 'Máximo',
      medidos: 'Árboles medidos',
      rango: 'mín. {minimo}, máx. {maximo}',
    },
    co2: {
      titulo: `Top ${ESPECIES_EN_EL_TOP} por CO₂ almacenado (total)`,
      descripcion: 'CO₂ almacenado en total por cada especie con dato',
      soloConDato: 'Solo especies con dato de CO₂',
      columna: 'Especie',
      total: 'CO₂ almacenado (total)',
      sinDato: 'Árboles sin dato',
      // Aviso bajo el gráfico: los árboles sin CO₂ no entran a la suma
      sinDatoNota: '{n} árboles sin dato de CO₂ no se suman',
      sinDatoNotaUno: '1 árbol sin dato de CO₂ no se suma',
    },
  },
  tablaConDesplazamiento: 'Tabla (se desplaza hacia los lados en pantallas angostas)',
  sinDato: 'Sin dato',
  verTabla: 'Ver datos en tabla',
  leyenda: 'Leyenda',
  // Texto alternativo de los gráficos de barras y de alturas
  alternativa: 'Gráfico «{titulo}» con {n} filas. El valor más alto es {mayor}.',
  alternativaSinDatos: 'Gráfico «{titulo}» sin datos.',
} as const

// LO QUE TARDA EL NÚMERO DE CADA TARJETA EN CONTAR DE 0 A SU VALOR (ms)
export const DURACION_CONTEO_CIFRAS_MS = 800

// CUÁNTAS TARJETAS Y CUÁNTOS GRÁFICOS DIBUJA EL ESQUELETO MIENTRAS CARGAN LAS CIFRAS (SOLO LA FORMA)
export const ESQUELETO_CIFRAS = { tarjetas: 3, graficos: 3 } as const
