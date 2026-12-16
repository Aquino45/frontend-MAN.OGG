// Archivo generado con `npm run contrato:tipos` desde el contrato del back. No se edita a mano.

export interface paths {
  '/salud': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /** Estado de la API y de la base de datos */
    get: operations['obtenerSalud']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/sectores': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /** Los sectores del campus como GeoJSON (polígonos en WGS84) */
    get: operations['listarSectores']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/sectores/{sector_id}/arboles': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /**
     * Los árboles de un sector como GeoJSON (puntos en WGS84)
     * @description Trae todos los árboles del sector, ordenados por `codigo`. Un árbol sin coordenadas viene con `geometry: null`: aparece en la lista, pero no en el mapa. La v0 no pagina; un sector tiene cientos de árboles, no miles.
     */
    get: operations['listarArbolesDeSector']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/conteos': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /**
     * Cuántos árboles hay por sector y por especie, con los muertos y los que no tienen ubicación
     * @description Una fila por sector y por especie, contada desde la base cada vez que se pide. Cada árbol cae en una sola categoría, en este orden: **muerto** (tipo «Muerto» o de la hoja `MUERTOS`), **sin ubicar** (vivo sin coordenadas), **vivo publicado** (sale en el mapa) o **en revisión** (vivo con coordenadas que quedó en revisión por otro motivo). Un muerto sin coordenadas cuenta una sola vez, como muerto. Los vivos son los publicados más los sin ubicar (`vivos = vivos_publicados + sin_ubicar`), y `sin_ubicar` dice cuántos de ellos no están en el mapa. Los muertos y los que están en revisión no salen en `/sectores/{sector_id}/arboles`. Un árbol sin especie identificada va con el nombre que trae la planilla (por ejemplo «No identificado»).
     */
    get: operations['obtenerConteos']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/arboles/{codigo}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /** La cartilla completa de un árbol */
    get: operations['obtenerArbol']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/admin/sesion': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /**
     * Si la sesión es de admin
     * @description Nunca falla por el token; sin token, con uno vencido o que no vale, responde `es_admin` en falso.
     */
    get: operations['obtenerSesionDeAdmin']
    put?: never
    /**
     * Entrar con una cuenta del panel y recibir un token que vence
     * @description Son las mismas cuentas del panel (Administrador, Editor o superusuario) y el mismo bloqueo por intentos fallidos. El token deja de valer al vencer, al cambiar la clave o al desactivar la cuenta. Cerrar sesión es descartarlo en el front.
     */
    post: operations['iniciarSesionDeAdmin']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/admin/sectores/{sector_id}/arboles': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /**
     * Los árboles de un sector para imprimir sus placas, también los no publicados
     * @description Trae los árboles del sector cuyo código empieza por `S<sector>-`, ordenados por `codigo`, publicados o en revisión, con o sin ubicación. No salen los muertos ni los de la papelera. Con `desde` y `hasta` (van juntos y con la misma letra, o sin letra) solo salen los códigos de ese rango; los códigos del rango que no existen no vienen. Un árbol que no está publicado todavía no tiene cartilla pública: `/arboles/{codigo}` responde 404.
     */
    get: operations['listarArbolesParaPlacas']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
}
export type webhooks = Record<string, never>
export interface components {
  schemas: {
    Credenciales: {
      usuario: string
      /** Format: password */
      clave: string
    }
    TokenDeAdmin: {
      /** @description Texto opaco; el front no lo interpreta. */
      token: string
      /** Format: date-time */
      expira_en: string
      usuario: string
    }
    SesionDeAdmin: {
      es_admin: boolean
      /** @description `null` si `es_admin` es falso. */
      usuario: string | null
    }
    /** @description Un extremo del rango de códigos sin el sector: letra opcional y hasta 3 dígitos (`A034`, `262`). */
    ExtremoDeRango: string
    ArbolParaPlaca: {
      codigo: components['schemas']['CodigoArbol']
      /** @description El de la especie vinculada o */
      nombre_comun: string | null
      /**
       * @description Estado del registro.
       * @enum {string}
       */
      estado: 'publicado' | 'en_revision'
      /** @description `true` si no tiene coordenadas y no sale en el mapa. */
      sin_ubicacion: boolean
    }
    ArbolesParaPlacas: {
      sector: number
      arboles: components['schemas']['ArbolParaPlaca'][]
    }
    Salud: {
      /** @enum {string} */
      estado: 'ok' | 'error'
      /** @description `ok` o una explicación corta del problema. */
      base_de_datos: string
      /** @description Versión de PostGIS que responde la BD. Solo viene cuando `estado` es `ok`. */
      postgis?: string
    }
    Error: {
      /** @description Mensaje en español. Es el formato de error de Django REST Framework. */
      detail: string
    }
    /**
     * @description Código del árbol: sector con 2 dígitos, un guion, una letra opcional y 3 dígitos. Vale el «Código por ubicación» de la planilla de campo (`S03-262`, sin letra) y el correlativo por sector (`S01-A001`). Es el mismo que va en la nota de la foto NoteCam. Es el identificador estable del árbol en la API.
     * @example S03-262
     * @example S01-A001
     */
    CodigoArbol: string
    /** @description [longitud, latitud] en grados WGS84. */
    Posicion: [number, number]
    Poligono: {
      /** @constant */
      type: 'Polygon'
      coordinates: components['schemas']['Posicion'][][]
    }
    Punto: {
      /** @constant */
      type: 'Point'
      coordinates: components['schemas']['Posicion']
    }
    SectorPropiedades: {
      id: number
      /** @example Sector 1 */
      nombre: string
      /** @description Nombre de un token de `src/styles/tokens.css` del front (sin `--`), por ejemplo `copa-carmin`. Si es `null`, el front usa el color de reposo de los sectores. */
      color: string | null
      /** @description `true` si el límite es una propuesta todavía no confirmada en campo. */
      provisional: boolean
      /** @description Árboles registrados y publicados en el sector. */
      total_arboles: number
    }
    SectorFeature: {
      /** @constant */
      type: 'Feature'
      id: number
      geometry: components['schemas']['Poligono']
      properties: components['schemas']['SectorPropiedades']
    }
    SectorColeccion: {
      /** @constant */
      type: 'FeatureCollection'
      features: components['schemas']['SectorFeature'][]
    }
    /** @description Los árboles de una especie en un sector, repartidos en categorías que no se cruzan. */
    ConteoFila: {
      sector: number
      /** @description El de la especie vinculada o */
      nombre_cientifico: string | null
      nombre_comun: string | null
      /** @description Vivos que salen en el mapa. */
      vivos_publicados: number
      /** @description Vivos sin coordenadas; no salen en el mapa. Ya están dentro de `vivos`. */
      sin_ubicar: number
      /** @description `vivos_publicados` más `sin_ubicar`. */
      vivos: number
      /** @description Árboles muertos */
      muertos: number
      /** @description Vivos con coordenadas que están en revisión por otro motivo (no cuentan en `vivos`). */
      en_revision: number
    }
    Conteos: {
      filas: components['schemas']['ConteoFila'][]
    }
    /** @description Lo necesario para listar el árbol, dibujarlo como punto y sacar cifras del conjunto (DAP, altura y origen). La cartilla completa sale de `/arboles/{codigo}`. */
    ArbolResumen: {
      codigo: components['schemas']['CodigoArbol']
      /**
       * Format: uuid
       * @description Identificador estable del árbol: no cambia aunque cambie su código
       */
      readonly uid: string
      sector: number
      nombre_comun: string | null
      nombre_cientifico: string | null
      /** @description Valor del catálogo de la planilla de la brigada (por ejemplo Nativa o Introducida / exótica). */
      origen: string | null
      altura_total_m: number | null
      /** @description Diámetro a la altura del pecho (1.30 m). */
      dap_cm: number | null
      /** @description Valor del catálogo de la planilla (Bueno */
      estado_general: string | null
      /** Format: uri */
      foto_miniatura_url: string | null
      /** @description kg de CO₂ equivalente; lo calcula el stakeholder. */
      co2_almacenado_kg: number | null
      /** @description kg de CO₂ por año; lo calcula el stakeholder. */
      co2_captura_anual_kg: number | null
      /** @description true solo si los valores de CO₂ de este árbol son una estimación simulada que se va a reemplazar; false si no hay CO₂ o si es el dato real (el de las planillas lo es) */
      co2_simulado: boolean
      /** @description Árbol destacado del sector, elegido por la administración del censo (con un tope por sector) */
      destacado: boolean
      /** @description Por qué se destaca; `null` si no es destacado */
      motivo_destacado: string | null
    }
    ArbolResumenFeature: {
      /** @constant */
      type: 'Feature'
      id: components['schemas']['CodigoArbol']
      geometry: components['schemas']['Punto'] | null
      properties: components['schemas']['ArbolResumen']
    }
    ArbolResumenColeccion: {
      /** @constant */
      type: 'FeatureCollection'
      features: components['schemas']['ArbolResumenFeature'][]
    }
    /** @description La cartilla del árbol. Los 19 campos de la visión del stakeholder, más su contexto de campo, su trazabilidad y sus cápsulas de ayuda. Los textos de estado son los del catálogo de la planilla de la brigada. */
    Arbol: {
      codigo: components['schemas']['CodigoArbol']
      /**
       * Format: uuid
       * @description Identificador estable del árbol: no cambia aunque cambie su código
       */
      readonly uid: string
      sector: number
      nombre_comun: string | null
      /** @description En cursiva en la UI. */
      nombre_cientifico: string | null
      /** @description Estado de la identificación según la planilla de la brigada (por ejemplo Identificada o Especie por verificar). */
      identificacion: string | null
      /** @description Valor del catálogo de la planilla de la brigada (por ejemplo Nativa o Introducida / exótica). */
      origen: string | null
      /** @description Según DS 043-2006-AG; la llena el stakeholder. */
      condicion_conservacion: string | null
      /** @description Grados WGS84 con 6 decimales. */
      lat: number | null
      /** @description Grados WGS84 con 6 decimales. */
      lon: number | null
      /** @description Metros este en UTM 18S (EPSG:32718), leídos de la ubicación tal como está guardada, sin transformar; con 2 decimales. Es null si el árbol no tiene ubicación. */
      utm_este_m: number | null
      /** @description Metros norte en UTM 18S (EPSG:32718), leídos de la ubicación tal como está guardada, sin transformar; con 2 decimales. Es null si el árbol no tiene ubicación. */
      utm_norte_m: number | null
      altura_total_m: number | null
      /** @description Diámetro a la altura del pecho (1.30 m). */
      dap_cm: number | null
      /** @description Diámetro de copa norte-sur. */
      copa_ns_m: number | null
      /** @description Diámetro de copa este-oeste. */
      copa_eo_m: number | null
      estado_general: string | null
      estado_copa: string | null
      tronco_danos: string | null
      raices_base: string | null
      interferencia_entorno: string | null
      /** @description Texto de campo de la planilla de la brigada, junto con las notas de la importación (por ejemplo un DAP no numérico). */
      observaciones: string | null
      /** Format: uri */
      foto_url: string | null
      /** Format: uri */
      foto_miniatura_url: string | null
      /** @description kg de CO₂ equivalente; lo calcula el stakeholder. */
      co2_almacenado_kg: number | null
      /** @description kg de CO₂ por año; lo calcula el stakeholder. */
      co2_captura_anual_kg: number | null
      /** @description true solo si los valores de CO₂ de este árbol son una estimación simulada que se va a reemplazar; false si no hay CO₂ o si es el dato real (el de las planillas lo es) */
      co2_simulado: boolean
      /** @description De dónde sale el registro (planilla */
      fuente: string
      /** Format: date */
      fecha_registro: string | null
      /** @description Árbol destacado del sector, elegido por la administración del censo (con un tope por sector) */
      destacado: boolean
      /** @description Por qué se destaca; `null` si no es destacado */
      motivo_destacado: string | null
      /** @description Ayudas en lenguaje simple, una por cada campo que tiene ayuda activa (son las mismas para todo árbol). Se muestran junto a cada dato de la cartilla. */
      capsulas: components['schemas']['Capsula'][]
      /** @description Ficha de la especie del árbol. Solo sale si está publicada; si no hay ficha publicada, es `null`. */
      ficha_especie: components['schemas']['FichaEspecie'] | null
    }
    /** @description Ayuda en lenguaje simple sobre un dato de la cartilla. */
    Capsula: {
      /** @description Clave de la ayuda. No siempre es una propiedad de `Arbol` (por ejemplo `ubicacion` o `tipo_individuo`). */
      campo: string
      /** @description Nombre del dato tal como se muestra al público. */
      titulo: string
      /** @description Qué significa ese dato */
      que_es: string
      /** @description Explicación del valor que tiene ESTE árbol en ese campo, si ese valor está en el catálogo; `null` si no está. */
      en_este_arbol: string | null
    }
    /** @description Qué aporta la especie del árbol, en lenguaje simple. Siempre cita su fuente. */
    FichaEspecie: {
      /** @description En cursiva en la UI. */
      nombre_cientifico: string
      nombre_comun: string
      /** @description Lo que aporta la especie */
      beneficios: string[]
      dato_curioso: string | null
      cuidados: string | null
      /** @description Historia de la especie en lenguaje simple; `null` si todavía no está redactada. */
      historia: string | null
      /** @description Datos curiosos de la especie */
      datos_curiosos: string[]
      /** @description De dónde sale el texto de la ficha (una fuente por línea). Nunca vacío. */
      fuente: string
    }
  }
  responses: {
    /** @description Faltan datos o están mal escritos. */
    PedidoInvalido: {
      headers: {
        [name: string]: unknown
      }
      content: {
        'application/json': components['schemas']['Error']
      }
    }
    /** @description Credenciales incorrectas, o falta el token, venció o no vale. */
    SinSesion: {
      headers: {
        [name: string]: unknown
      }
      content: {
        'application/json': components['schemas']['Error']
      }
    }
    /** @description La cuenta existe pero no tiene acceso de administración. */
    SinPermiso: {
      headers: {
        [name: string]: unknown
      }
      content: {
        'application/json': components['schemas']['Error']
      }
    }
    /** @description Demasiados intentos; hay que esperar. */
    DemasiadosPedidos: {
      headers: {
        [name: string]: unknown
      }
      content: {
        'application/json': components['schemas']['Error']
      }
    }
    /** @description No existe un recurso con ese identificador. */
    NoEncontrado: {
      headers: {
        [name: string]: unknown
      }
      content: {
        /**
         * @example {
         *       "detail": "No encontrado."
         *     }
         */
        'application/json': components['schemas']['Error']
      }
    }
  }
  parameters: {
    /** @description El `id` del sector (1, 2, 3…). No hay un máximo fijo; agregar sectores no cambia el contrato. */
    SectorId: number
  }
  requestBodies: never
  headers: never
  pathItems: never
}
export type $defs = Record<string, never>
export interface operations {
  obtenerSalud: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description La API y la BD responden. */
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          /**
           * @example {
           *       "estado": "ok",
           *       "base_de_datos": "ok",
           *       "postgis": "3.4 USE_GEOS=1 USE_PROJ=1 USE_STATS=1"
           *     }
           */
          'application/json': components['schemas']['Salud']
        }
      }
      /** @description La API responde, pero la BD no. */
      503: {
        headers: {
          [name: string]: unknown
        }
        content: {
          /**
           * @example {
           *       "estado": "error",
           *       "base_de_datos": "sin conexión"
           *     }
           */
          'application/json': components['schemas']['Salud']
        }
      }
    }
  }
  listarSectores: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description Todos los sectores, ordenados por `id`. */
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': components['schemas']['SectorColeccion']
        }
      }
    }
  }
  listarArbolesDeSector: {
    parameters: {
      query?: never
      header?: never
      path: {
        /** @description El `id` del sector (1, 2, 3…). No hay un máximo fijo; agregar sectores no cambia el contrato. */
        sector_id: components['parameters']['SectorId']
      }
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description Árboles del sector (puede ser una colección vacía). */
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': components['schemas']['ArbolResumenColeccion']
        }
      }
      404: components['responses']['NoEncontrado']
    }
  }
  obtenerConteos: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description Los conteos de todos los sectores; vacío si no hay árboles. */
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': components['schemas']['Conteos']
        }
      }
    }
  }
  obtenerArbol: {
    parameters: {
      query?: never
      header?: never
      path: {
        codigo: components['schemas']['CodigoArbol']
      }
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description La cartilla con los 19 campos de la visión, más su contexto de campo, su trazabilidad y sus cápsulas de ayuda. */
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': components['schemas']['Arbol']
        }
      }
      404: components['responses']['NoEncontrado']
    }
  }
  obtenerSesionDeAdmin: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description El estado de la sesión. */
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          /**
           * @example {
           *       "es_admin": false,
           *       "usuario": null
           *     }
           */
          'application/json': components['schemas']['SesionDeAdmin']
        }
      }
    }
  }
  iniciarSesionDeAdmin: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': components['schemas']['Credenciales']
      }
    }
    responses: {
      /** @description Credenciales correctas. */
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': components['schemas']['TokenDeAdmin']
        }
      }
      400: components['responses']['PedidoInvalido']
      401: components['responses']['SinSesion']
      403: components['responses']['SinPermiso']
      429: components['responses']['DemasiadosPedidos']
    }
  }
  listarArbolesParaPlacas: {
    parameters: {
      query?: {
        desde?: components['schemas']['ExtremoDeRango']
        hasta?: components['schemas']['ExtremoDeRango']
      }
      header?: never
      path: {
        /** @description El `id` del sector (1, 2, 3…). No hay un máximo fijo; agregar sectores no cambia el contrato. */
        sector_id: components['parameters']['SectorId']
      }
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description Los árboles (puede ser una lista vacía). */
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          /**
           * @example {
           *       "sector": 1,
           *       "arboles": [
           *         {
           *           "codigo": "S01-A001",
           *           "nombre_comun": "Molle",
           *           "estado": "publicado",
           *           "sin_ubicacion": false
           *         },
           *         {
           *           "codigo": "S01-A002",
           *           "nombre_comun": null,
           *           "estado": "en_revision",
           *           "sin_ubicacion": true
           *         }
           *       ]
           *     }
           */
          'application/json': components['schemas']['ArbolesParaPlacas']
        }
      }
      400: components['responses']['PedidoInvalido']
      401: components['responses']['SinSesion']
      403: components['responses']['SinPermiso']
      404: components['responses']['NoEncontrado']
    }
  }
}
