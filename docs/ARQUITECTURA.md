# Arquitectura del front — Censo arbóreo UPeU Lima

Este archivo manda sobre dónde va cada cosa en este repo (el front). **Antes de crear un archivo, ubícalo aquí.** Si no encaja en ninguna capa, el agente se detiene y pregunta; nunca inventa una carpeta nueva.

## 1. Idea en una línea
SPA React + Vite + TypeScript, **modular por funcionalidad** (cada pantalla o pieza del producto es un módulo en `src/modulos/`) y **en capas dentro de cada módulo: vista → hook → cliente de la API → contrato**. Los datos tienen la forma de `contrato/openapi.yaml` (en el back). Los tipos se generan desde el contrato y nunca se escriben a mano.

## 2. Equivalencias (para quien viene de Spring)
| Idea | Aquí | Archivo |
|---|---|---|
| DTO | tipos **generados** desde el contrato | `src/api/schema.d.ts` (no se edita) |
| Repository / cliente HTTP | cliente de la API: un fetch por ruta, con la URL del entorno | `src/api/cliente.ts` |
| Fuente alternativa (mock) | mocks con la forma exacta del contrato | `src/mocks/` |
| Service | **hook** que pide los datos y maneja carga y error | `src/modulos/<modulo>/hooks/use<Cosa>.ts` |
| Controller + vista | **vista** (pantalla) que arma componentes | `src/modulos/<modulo>/vistas/` |
| Componentes de UI | piezas sin fetch: del módulo, o compartidas si las usan 2 módulos o más | `src/modulos/<modulo>/componentes/` o `src/compartido/` |
| `application.properties` | entorno tipado | `src/config/entorno.ts` |
| Constantes | módulo único | `src/config/constantes.ts` |
| Tema | tokens de diseño | `src/styles/tokens.css` |
| Paquete por funcionalidad (package-by-feature) | **módulo** | `src/modulos/<modulo>/` |
| API pública del paquete | `index.ts` del módulo: lo único que otro módulo puede importar | `src/modulos/<modulo>/index.ts` |

## 3. Árbol
```text
censo-arboreo-frontend/
├── src/
│   ├── main.tsx, App.tsx      ← arranque, rutas y proveedor del tema
│   ├── vite-env.d.ts          ← tipos de Vite
│   ├── config/
│   │   ├── entorno.ts         ← ÚNICO lugar que lee import.meta.env
│   │   └── constantes.ts      ← constantes de negocio (MAYÚSCULAS)
│   ├── styles/
│   │   ├── tokens.css         ← colores de la interfaz (tema oscuro y claro); con follaje.tokens.css y sectores.tokens.css, los ÚNICOS lugares con colores
│   │   ├── sectores.tokens.css ← paleta categórica de 8 colores, uno por sector del mapa (oscuro y claro) y el porcentaje de relleno; con tokens.css y follaje.tokens.css, los ÚNICOS lugares con colores
│   │   ├── follaje.tokens.css ← follaje y corteza del árbol de la portada y de los sprites por especie, con el contorno por tema
│   │   ├── escala.tokens.css  ← escala tipográfica, espaciado base 4, radios y la sombra única
│   │   ├── movimiento.tokens.css ← duraciones y curvas (con movimiento reducido todo queda en 0)
│   │   ├── botones.estilos.css ← sistema único de botones
│   │   ├── base.estilos.css   ← estilos base de los elementos
│   │   └── global.css
│   ├── api/
│   │   ├── schema.d.ts        ← generado con openapi-typescript (no se edita)
│   │   ├── cliente.ts         ← obtenerSectores(), obtenerArbolesDeSector(id), obtenerArbol(codigo)
│   │   └── clienteAdmin.ts    ← rutas con sesión: obtenerSesionAdmin(), obtenerArbolesParaPlacas()
│   ├── assets/                ← imágenes del sitio que se importan desde el código (hoy `fondo-upeu.jpeg`, el banner de la portada, y `arbol-pixelado.gif`, del easter egg; ya no hay audio del easter egg en el repo: suena desde YouTube)
│   ├── mocks/                 ← mocks con la forma del contrato (0.9.0 en la ficha de especie) (el resumen del árbol trae DAP, altura y origen; solo el sector 1 trae árboles); se eligen con VITE_USAR_MOCKS
│   ├── compartido/            ← lo que usan 2 módulos o más: SinDato, la marca (`marca/`: sprites pixel por especie, símbolo y wordmark del logo y la co-marca con la UPeU), los estados de carga, vacío y error, los hooks del campus con su caché (`cacheCampus`, `useSectoresDelCampus`, `useArbolesDelCampus`, `useConteosDelCampus`), los conteos de `/conteos` (`conteos.ts`: solo suma filas; `textosConteos.ts`; `LineasDeConteo`) y el movimiento común: `modalidadEntrada` (con el teclado no se anima), `usePideMenosMovimiento`, `transicion` (transiciones del navegador), `ProveedorTransicionDePagina` y `useEnlaceConTransicion` (cambio de página con transición)
│   ├── lib/                   ← funciones puras que usan 2 módulos o más (formatear unidades, elegirVariante)
│   ├── test/                  ← setup.ts de Vitest
│   └── modulos/               ← una carpeta por funcionalidad
│       ├── mapa/              ← mapa ilustrado, hover y selección de sector; y el mapa real (`componentes/MapaReal`, en su propio chunk con MapLibre): calles (OpenStreetMap, sin clave) y satélite (Esri, con `VITE_ESRI_CLAVE`), con los mismos sectores, límites (continuo o punteado), puntos y estrellas que el ilustrado; el panel del sector lista una tarjeta por especie (`ListaEspecies`, `TarjetaEspecie`: sprite, nombres y «N ejemplares», sin códigos; `lib/especiesDeSector`, de más a menos ejemplares) y elegirla resalta con estrella todos los árboles de la especie y abre su cartilla con un árbol representativo (`lib/arbolRepresentativo`: el primero con foto o, si no, el primero por código; su código solo va en la URL); elegir de nuevo la resaltada la quita (estado en `VistaMapa`, fuera de la URL; clave en `compartido/especiesPorZona.ts`); cada sector lleva su color (`lib/colorSector.ts`: sale del id, módulo 8) y la leyenda lista cada sector con él
│       │   ├── componentes/   ← MapaSectores, PanelSector…
│       │   ├── hooks/         ← useArbolesDeSector
│       │   ├── vistas/        ← VistaMapa
│       │   └── index.ts       ← API pública del módulo
│       ├── placas/            ← generador de placas de madera (administración, `/administracion/placas`, solo con `VITE_PLACAS_ACTIVAS=true`): no tiene login propio: la sesión llega del panel del censo (sección «Placas QR» del back) en el fragmento de la URL, que `lib/sesion` guarda en `sessionStorage` y borra de la barra (`hooks/useSesionAdmin`; se cierra al vencer o con 401/403; sin sesión, `componentes/SinSesion` enlaza al panel con `VITE_URL_PANEL`) y elige árboles del listado de administración de un sector (`hooks/useArbolesParaPlacas`, `api/clienteAdmin.ts`); placa individual en PNG y placas en bloque en .zip; `lib/` (rango de códigos, dibujo en lienzo, QR con `qrcode`, zip con `jszip`), `recursos/placa-base.jpg`; medidas y textos en `config/placas.ts`. El QR apunta a `/arbol/<código>` (`modulos/mapa/vistas/VistaFichaArbol`, que abre la ficha en el mapa)
│       ├── tema/              ← modo claro/oscuro: useTema + InterruptorTema
│       ├── cartilla/          ← cartilla de la especie del árbol: componentes/ (CartillaEspecie, alturas, CO₂, historia y datos curiosos de la ficha, con «Pendiente de redactar» si faltan, y una línea de «Fuentes» con enlaces (`lib/fuentesDeFicha.ts`, nombres en `config/fuentes.ts`); sin ellos para «No identificado»), hooks/ (useArbol, useEspecie), lib/ (estadísticas y datos de la especie), vistas/, index.ts
│       ├── entrada/           ← animación de entrada al mapa, con variantes; `hooks/contextoEntrada.ts` dice a quien está debajo si la entrada sigue en curso (lo usa el árbol de Inicio)
│       ├── armazon/           ← cabecera, navegación, pie y página «no encontrada»: lo común a todas las rutas
│       ├── inicio/            ← página de Inicio: portada estilo banner (foto del campus a todo ancho, degradado azul, sin insignias) y el árbol animado `ArbolAnimado` (hoy sin montar, a la espera del easter egg; dibujo en `lib/dibujoArbol.ts` y `lib/piezasArbol.ts`, guion en `lib/guionArbol.ts`, animación con la API de animaciones del navegador), cifras del censo, mapa compacto de sectores y especies principales por zona (`lib/especiesPorZona.ts`, `BloqueEspeciesPorZona`; por especie y zona, sin enlaces a árboles)
│       ├── easteregg/         ← el árbol pixelado centrado (hasta 40 % del alto de la ventana) con su música: sale con una probabilidad de 0,777 % (`PROBABILIDAD_EASTER_EGG` en `config/easteregg.ts`) al cambiar de ruta; `componentes/EasterEgg` va dentro del router (lo monta `App`, con el azar inyectable), `hooks/useSorteoAlCambiarDePagina` (no sortea al cargar ni al cambiar solo la consulta) y `componentes/MusicaYoutube` (el video de YouTube por la IFrame Player API sobre youtube-nocookie, cargada solo al aparecer, en `lib/youtube.ts`; constantes en `config/musicaEasterEgg.ts`; botón si el autoplay se bloquea), `lib/sorteo`; se cierra solo a los 10 s, con el versículo Josué 1:9 en Cormorant Garamond y hojas que caen (`componentes/HojasCayendo`, datos en `config/hojasEasterEgg.ts`) (`EASTER_EGG_DURACION_MS`), con Escape o al navegar (`hooks/useCierreEasterEgg`); al cerrarse por tiempo o Escape no desaparece en seco: `hooks/useSalidaEasterEgg` lanza un crossfade de la capa entera (700 ms; 200 ms con «reducir movimiento»; constantes en `config/transicionEasterEgg.ts`) y la música baja su volumen; navegar la corta al instante
│       ├── explorar/          ← `/especies` (antes `/arboles`, que redirige): una tarjeta por especie, sector y origen del dato (sin enlaces a árboles), con buscador y filtros de sector y origen guardados en la URL; usa `compartido/especiesPorZona.ts`; componentes/, hooks/, lib/ (filtros y `especiesDeSector`), vistas/
│       ├── colaboradores/     ← `/colaboradores`: introducción, logos institucionales por niveles, equipo y pie. `vistas/VistaColaboradores` y `componentes/` (`LogosInstitucionales` —lo exporta el `index.ts` y lo usa también la franja del final de Inicio—, `NivelInstitucional`, `LogoColaborador`, `GrupoDelEquipo`) solo pintan; todo sale de `config/colaboradores.ts` (niveles, instituciones, equipo). `lib/logosDeColaboradores` resuelve `<logo>-claro.webp` / `-oscuro.webp` de `src/assets/colaboradores/`; el CSS muestra el del tema
│       └── cifras/            ← `/cifras`: solo información general y por especie, sin filtros ni nada por árbol. Tres tarjetas con conteo animado, dona de vivos y muertos, árboles (apilados) y especies por sector, y por especie un Top 10 de especies identificadas (`lib/top`; lo no identificado va aparte) de árboles, altura (promedio, mínimo y máximo) y CO₂ almacenado total, con las tablas completas. `componentes/MarcoGrafico` da a cada gráfico título, texto alternativo, entrada al verse y su tabla desplegable; los dibujos son SVG y CSS propios (`BarrasHorizontales`, `BarrasApiladas`, `DonaProporcion`, `RangoAltura`; estilos en `graficos.estilos.css`); `lib/cifrasCenso` (puro, testeado) calcula todo de la API y `lib/filasEspecie` y `lib/graficos` arman las filas y proporciones; textos en `config/tablero.ts`; sin librerías de gráficos
├── public/                    ← estáticos sin import (favicon.svg). Las ilustraciones NO van aquí: se importan desde su módulo
├── scripts/                   ← verificar-colores.mjs, generar-tipos
└── docs/                      ← ARQUITECTURA (este) y requerimientos
```
Cada módulo usa solo las subcarpetas que necesita (`componentes/`, `hooks/`, `vistas/`, `lib/`, `recursos/` para sus imágenes) y siempre tiene `index.ts`. **Módulo nuevo (replicable):** se agrega primero a este árbol, se crea con la misma forma que `modulos/mapa/` y entra a la regla de fronteras de ESLint, que se arma recorriendo `src/modulos/` y no con una lista escrita a mano.

## 4. Reglas de capas
| Capa | Puede usar | No puede |
|---|---|---|
| `modulos/*/vistas/` | hooks y componentes de su módulo, `compartido/`, el `index.ts` de otro módulo | hacer fetch, leer `import.meta.env` |
| `modulos/*/componentes/` y `compartido/` | props, tokens, `lib/` | hacer fetch o llamar hooks de datos (reciben los datos por props) |
| `modulos/*/hooks/` | `api/cliente.ts` | armar URLs, saber si hay mocks |
| `api/cliente.ts` | `config/entorno.ts`, `schema.d.ts`, `mocks/` | guardar estado de UI, importar de `modulos/` |
| `lib/` (raíz o de un módulo) | nada de React | efectos secundarios |

- **Caché del campus:** `compartido/cacheCampus.ts` guarda en memoria la petición de sectores, la de árboles y la de conteos (`/conteos`) del campus (una sola llamada aunque la pidan Inicio, el pie, Explorar y Cifras). Un error no se guarda, lo guardado vence pasado `TIEMPO_VIDA_CACHE_CAMPUS_MS` y «Reintentar» invalida esa parte y avisa a los hooks montados para que vuelvan a pedir.
- Ningún color, tamaño ni duración escrito a mano: siempre `var(--token)`. Lo vigila `npm run verificar:colores`.
- Un campo sin dato se muestra «Sin dato».
- Los tests van junto al archivo (`*.test.ts(x)`). Un archivo de más de ~300 líneas se parte.
- **Fronteras entre módulos:** un módulo importa de otro **solo** por su `index.ts`, nunca desde `modulos/<otro>/componentes/…`. `compartido/`, `lib/`, `api/` y `config/` nunca importan de `modulos/`. Lo vigila ESLint con `no-restricted-imports`. Un componente pasa a `compartido/` cuando lo usan 2 módulos, no antes.
- **Marca:** los dibujos pixel (los 5 sprites por especie en 16 y 32, el símbolo del logo y su versión mínima) son datos en `compartido/marca/*.datos.ts`: filas de letras, una letra por color (ver `marca.estilos.css`): el símbolo y los sprites usan tonos de follaje y corteza (S sombra, E medio, L luz, K contorno de 1 celda que toca el fondo, A acento de la especie, Q corteza, P corteza en sombra, R borde del tronco; en el símbolo, Y insignia y Z su visto), con un verde propio por especie en los sprites (`data-especie` y `follaje.tokens.css`). El favicon es estático: usa tonos medios que se leen sobre pestañas claras y oscuras. El sprite de cada árbol se elige por el género de su nombre científico o por un alias de su nombre común (`SPRITES_POR_ESPECIE` en `config/constantes.ts`); sin coincidencia, el genérico. El wordmark es texto en Bricolage (700 para «CENSO», 800 para «Arbóreo»). Los logos oficiales de la UPeU viven en `marca/recursos/` y se usan tal cual (el blanco solo sin su bloque de metadatos; `verificar:colores` no mira los SVG de `recursos/`). La cabecera lleva el logo de 40 px (32 px en el celular) y la co-marca de la UPeU solo desde 64rem; la co-marca completa va en el pie. El área de resguardo del logo de la UPeU (la mitad de su alto por cada lado) es provisional y no se verificó con su manual de marca.
- **Variantes de adorno:** las frases de carga, las ilustraciones decorativas del mapa y la animación de entrada eligen su variante con `lib/elegirVariante(pesos, aleatorio)` y una tabla de pesos en `config/constantes.ts` (`PESOS_…`). Cada vista se sortea de nuevo; no hay contadores. Las ilustraciones se importan desde su módulo (`recursos/`, con nombre de archivo neutro y hash de Vite) y toda variante que no sea la estándar se carga con `import()` solo cuando sale. El aleatorio se inyecta, así que los tests no dependen de la suerte.
- **Tema claro y oscuro:** arranca según `prefers-color-scheme` y un interruptor manual lo cambia; la elección se recuerda en el navegador (con `try/catch`, y sin ella la página sigue andando). El tema solo pone un atributo en `<html>`, y `tokens.css` redefine los alias semánticos (`--color-fondo`, `--color-texto`…). Los componentes no saben qué tema hay. El nombre del atributo, los valores de tema y la clave de almacenamiento son constantes de `config/constantes.ts` (por ejemplo `ATRIBUTO_TEMA`, `TEMAS`, `CLAVE_TEMA_GUARDADO`), nunca texto suelto.

## 5. Receta: mostrar un dato nuevo
0. ¿A qué módulo pertenece? Si no encaja en ninguno, se pregunta.
1. ¿Está en el contrato? Si no, primero va un ticket BE de contrato.
2. Se regeneran los tipos (`npm run contrato:tipos`).
3. Función en `api/cliente.ts`, más su mock en `mocks/`.
4. Hook en `modulos/<modulo>/hooks/`, con estado de carga y de error.
5. Componente en `modulos/<modulo>/componentes/` (o en `compartido/` si ya lo usan 2 módulos), que recibe el dato por props, con su test.
6. Se usa desde la vista del módulo. Si otro módulo lo necesita, se exporta en su `index.ts`.

## 6. Seguridad mínima
- Nada secreto en el front: todo lo `VITE_*` es público.
- Las URLs salen de `VITE_API_URL`; ningún `localhost` escrito a mano.
- Nada de `dangerouslySetInnerHTML` con datos de la API.

## Fallos que no dejan la página en blanco (FE-057)
- `api/formato.ts`: el cliente rechaza (`ErrorFormato`) un 200 que no tiene la forma del contrato en `/sectores`, `/conteos` y los árboles de un sector; las vistas muestran su estado de error.
- `compartido/LimiteDeError`: uno por ruta y uno general, en `App`.
- `vite.config.ts`: `server.watch.awaitWriteFinish`, para que el servidor de desarrollo no guarde un archivo a medio escribir.
