// Comprueba que lo que llega de la API tenga la forma del contrato antes de dárselo a las vistas: un 200 con otro
// formato debe acabar en el estado de error, no en una vista que revienta al dibujarse. Solo se mira lo que las
// vistas necesitan para no romperse; los tipos siguen saliendo del contrato.
type Objeto = Record<string, unknown>

const esObjeto = (valor: unknown): valor is Objeto => typeof valor === 'object' && valor !== null
const esListaDe = (valor: unknown, cumple: (elemento: Objeto) => boolean) =>
  Array.isArray(valor) && valor.every((elemento) => esObjeto(elemento) && cumple(elemento))
const sonNumeros = (objeto: Objeto, campos: readonly string[]) =>
  campos.every((campo) => typeof objeto[campo] === 'number')
const sonTextosONulos = (objeto: Objeto, campos: readonly string[]) =>
  campos.every((campo) => objeto[campo] === null || typeof objeto[campo] === 'string')
const esGeometria = (valor: unknown) => esObjeto(valor) && Array.isArray(valor.coordinates)

const CIFRAS_DE_FILA = [
  'sector',
  'vivos_publicados',
  'sin_ubicar',
  'vivos',
  'muertos',
  'en_revision',
] as const
const NOMBRES_DE_FILA = ['nombre_cientifico', 'nombre_comun'] as const

export const esConteos = (cuerpo: unknown) =>
  esObjeto(cuerpo) &&
  esListaDe(
    cuerpo.filas,
    (fila) => sonNumeros(fila, CIFRAS_DE_FILA) && sonTextosONulos(fila, NOMBRES_DE_FILA),
  )

export const esColeccionDeSectores = (cuerpo: unknown) =>
  esObjeto(cuerpo) &&
  esListaDe(
    cuerpo.features,
    ({ geometry, properties }) =>
      esGeometria(geometry) &&
      esObjeto(properties) &&
      sonNumeros(properties, ['id', 'total_arboles']) &&
      typeof properties.nombre === 'string',
  )

export const esColeccionDeArboles = (cuerpo: unknown) =>
  esObjeto(cuerpo) &&
  esListaDe(
    cuerpo.features,
    ({ geometry, properties }) =>
      (geometry === null || esGeometria(geometry)) &&
      esObjeto(properties) &&
      typeof properties.codigo === 'string' &&
      typeof properties.sector === 'number',
  )

export const esTokenDeAdmin = (cuerpo: unknown) =>
  esObjeto(cuerpo) &&
  ['token', 'expira_en', 'usuario'].every((campo) => typeof cuerpo[campo] === 'string')

export const esSesionDeAdmin = (cuerpo: unknown) =>
  esObjeto(cuerpo) && typeof cuerpo.es_admin === 'boolean'

export const esArbolesParaPlacas = (cuerpo: unknown) =>
  esObjeto(cuerpo) &&
  esListaDe(
    cuerpo.arboles,
    (arbol) =>
      typeof arbol.codigo === 'string' &&
      typeof arbol.estado === 'string' &&
      typeof arbol.sin_ubicacion === 'boolean' &&
      sonTextosONulos(arbol, ['nombre_comun']),
  )
