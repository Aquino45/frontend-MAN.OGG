# ESTADO — frontend-MAN.OGG

Actualizado: 10/12/2026 (FE-022, FE-028, FE-029, FE-030 y FE-033, en revisión).
Actualizado: 12/10/2026 (ticket FE-016, en revisión).
Actualizado: 28/11/2026 (ticket FE-018, en revisión).
Actualizado: 28/11/2026 (tickets FE-020 y FE-021, mergeados en #38).
Actualizado: 04/12/2026 (tickets FE-019 y FE-024, mergeados en #40).
Actualizado: 09/12/2026 (ticket FE-026, mergeado en #40).
Actualizado: 09/12/2026 (ticket FE-027, en revisión).

## Dónde estamos
- FE-033 — el panel del sector lista especies: salen los botones de especie y la lista de árboles con código; ahora hay una tarjeta por especie (sprite, nombre común, científico y «N ejemplares», de más a menos) con `aria-pressed`. Elegirla resalta con estrella todos sus árboles (Ilustrado, Calles y Satélite) y abre la cartilla con un árbol representativo (el primero con foto o, si no, el primero por código; su código solo va en la URL); elegir otra mueve el resaltado y volver a elegir la misma lo quita. Resumen en `docs/tickets/FE-033.md`.
- FE-022 (en curso) — logos: primera parte hecha, la UPeU va primero en la cabecera, luego el separador y el logo del censo; falta reemplazar los archivos cuando llegue la ruta real. Resumen en `docs/tickets/FE-022.md`.
- **Mapa real (RF-10):** junto al mapa ilustrado, las vistas «Calles» (teselas de OpenStreetMap, sin clave) y «Satélite» (Esri World Imagery, solo con `VITE_ESRI_CLAVE`), con los mismos sectores y árboles: límite continuo si el sector es real y punteado si es provisional, nombre de cada sector, y los árboles con el mismo punto del mapa ilustrado (`PuntoArbol`, montado en marcadores HTML de MapLibre): cascada al entrar al sector, hover y resaltado sincronizados con la lista, foco y apertura con clic, Enter o espacio, y estrella en los destacados. Sin clave no hay satélite ni errores. Una tesela que falla se vuelve a pedir; si el mapa no puede cargar, un aviso dice por qué y deja reintentar o pasar al ilustrado. Va en su propio chunk (`MapaReal`, MapLibre 6.11.2) y solo se descarga al activar una de las dos vistas; con «reducir movimiento» la cámara salta. Atribución visible: «© OpenStreetMap» en las dos vistas y la de Esri en el satélite.
- **Marca:** logo «Vivero» redibujado (copas redondas y completas, tres baldosas que no se pisan, favicon de 16 y 32 px) y de vuelta en la cabecera con la co-marca UPeU de 32 px y su resguardo (solo desde 32rem); entrada corta del logo al abrir el sitio y hover de 2 px, apagados con «reducir movimiento». El horizonte de copa lleva el color de la sección de arriba y se ve igual en todos los cortes.
- **Portada (FE-026):** banner a todo ancho con la foto del campus y un degradado azul a la izquierda; título, frase y botones sobre el degradado y un «Contador de árboles» arriba a la derecha con el total de la API. El árbol pixelado ya no está en la portada (el componente sigue en el repo, sin montar).
- **Rutas** con `react-router`: `/` Inicio, `/mapa` el mapa y la cartilla (con `?sector=&arbol=`), `/especies` Especies (`/arboles` redirige), `/cifras` Cifras y una página «no encontrada» para lo demás. Los enlaces viejos `/?sector=…` o `/?arbol=…` redirigen a `/mapa` con la misma consulta. Una sola cabecera (marca, Inicio · Mapa · Especies · Cifras, con «Menú» en celular, y el tema) y un pie con el crédito de OpenStreetMap (ODbL).
- **Página de Inicio:** portada, las cifras del censo calculadas desde la API (total de árboles, sectores y especies identificadas), el mapa compacto de los 5 sectores (cada uno enlaza a `/mapa?sector=<id>`, con su total de árboles) y las especies principales de cada zona (hasta 3 por zona; la tarjeta enlaza al sector, no a árboles). Cada bloque tiene su esqueleto de carga y su error con «Reintentar». La entrada animada sale solo al abrir el sitio en Inicio.
- **Especies (`/especies`):** una tarjeta por especie y sector, con nombre común, nombre científico, sector y número de ejemplares; sin enlaces ni códigos de árbol. Buscador por nombre común o científico y filtro por sector, guardados en la URL; contador y vacío con «Limpiar filtros». Los enlaces viejos a `/arboles` redirigen.
- **Cifras (`/cifras`):** el tablero cuenta el censo en orden: 4 indicadores con contexto, qué especies hay (dona y nativas), de qué tamaño son (dispersión DAP × altura e histograma), en qué estado están, cuánto CO₂ guardan (4 bloques, «Simulado» mientras lo diga la API) y cómo se reparten por sector (mapa de calor). El título de cada gráfico dice el hallazgo de los datos visibles; pasar o enfocar una marca muestra su valor exacto; el sector o la especie elegidos se resaltan en todos los gráficos; los filtros viven en la dirección y cada gráfico trae su tabla accesible.
- **Cápsulas «?» y «Sobre este árbol»:** en la cartilla, un botón «?» junto a cada dato con ayuda abre una burbuja con el texto de la API (hover solo con cursor fino; clic, toque, Esc, clic fuera o foco que se va la cierran; una a la vez). La sección «Sobre este árbol» explica el estado, el motivo si es destacado y la ficha de la especie si viene; si no hay nada que decir, no sale. Tipos del contrato 0.7.0; la API real aún no publica cápsulas ni fichas, y con ella la cartilla queda sin botones ni sección.
- **Sistema de diseño:** escala tipográfica, espaciado base 4, radios, una sola sombra, duraciones y curvas en tokens; botones y estados de carga, vacío y error compartidos; 360 px sin cortes; con movimiento reducido no hay animaciones.
- **Caché del campus:** sectores y árboles se piden una vez para todo el sitio, vencen a los 5 minutos y «Reintentar» invalida esa parte y avisa a los hooks montados.
- **Tipografía:** las etiquetas usan `--fuente-etiqueta` (Bricolage 600, mayúsculas y espaciado).
- El front muestra el **mapa ilustrado de los 5 sectores**, dibujado desde los polígonos del contrato: hover, teclado y toque resaltan un sector y atenúan los demás; click o Enter **entran** al sector (el mapa se acerca, los demás quedan atenuados) y abren su panel con la lista de árboles, que también se dibujan como puntos en su posición real. Los límites provisionales van punteados.
- **Cartilla del árbol** con los 19 campos (foto, indicadores de altura, copa y DAP, CO₂ y estados), con «Sin dato» donde falta un valor y la etiqueta «Simulado» junto al CO₂ cuando la API lo declara simulado. El sector y el árbol abiertos viven en la URL (`?sector=<id>&arbol=<codigo>`), y «atrás» y `Esc` los cierran.
- Con mocks solo el sector 1 trae árboles (S01-A001 y S01-A012 tienen cartilla; A002 y A015 dicen «No encontramos el árbol»; son mocks con la forma del contrato 0.7.0). El nombre público es «Censo arbóreo UPeU Lima».
- **Tema claro y oscuro:** arranca según el sistema y el interruptor lo recuerda en el navegador.
- **Variantes de adorno:** `lib/elegirVariante` con tablas de pesos (frases de carga y glifos decorativos).
- Tipos generados del contrato (`npm run contrato:tipos`), cliente de la API con mocks (`VITE_USAR_MOCKS`) y regla de ESLint de fronteras entre módulos.
- Hito M0 (disciplina) en curso.

## Último ticket
- FE-029 — resaltado por especie en la vista del sector: sale la estrella fija y la etiqueta «Destacado» del mapa y la lista del sector; un selector «Especies del sector» (con conteo) resalta con estrella todos los árboles de la especie elegida, en el mapa ilustrado, Calles y Satélite. `destacado` sigue en el contrato y en la cartilla. Resumen en `docs/tickets/FE-029.md`.
- FE-030 — cartilla por especie: la cartilla muestra solo la especie del árbol (nombres, ejemplares, foto, altura promedio/mínima/máxima y CO₂ total calculados de la API); abrir un árbol resalta su especie. Historia y datos curiosos son texto provisional «Pendiente de redactar» hasta que el back traiga los campos (borrador BE-032 en el back). Resumen en `docs/tickets/FE-030.md`.
- FE-028 — un color por sector en el mapa: paleta de 8 colores en `src/styles/sectores.tokens.css`, el color sale del id del sector, relleno semitransparente y borde del mismo color en el mapa ilustrado, Calles y Satélite, y una leyenda con el nombre y color de cada sector. Resumen en `docs/tickets/FE-028.md`.
- FE-027 — sin datos de ejemplo: contrato 0.7.0 (el campo `demo` sale de `Arbol` y `ArbolResumen`), el contador de Inicio muestra solo el total de la API, y desaparecen el sello, las etiquetas, el filtro de origen, la separación campo/ejemplo en Cifras, la nota del pie y los mocks demo (el mock completo es ahora un árbol ordinario). Resumen en `docs/tickets/FE-027.md`.
- FE-026 — portada estilo banner: foto `src/assets/fondo-upeu.jpeg`, degradado azul, contador de árboles desde la API y sin el árbol pixelado (mergeado en #40). Resumen en `docs/tickets/FE-026.md`.
- FE-021 — tablero de Cifras que se entiende de un vistazo (mergeado en #38; Issue #36): 6 secciones en orden (de un vistazo, especies, tamaño, estado, CO₂ y reparto por sector), 4 indicadores con contexto, títulos que dicen el hallazgo calculado de los datos, valor exacto al pasar o enfocar, resaltado cruzado del sector y la especie elegidos, esqueleto con la forma del tablero y la tabla de cada gráfico. Auditoría y resumen en `docs/tickets/FE-021.md`.
- FE-020 — Satélite y Calles robustos (mergeado en #38; Issue #35): una falla suelta de teselas ya no tumba el mapa (se reintenta con espera creciente), los errores fatales tienen un aviso claro con «Reintentar» y «Ver el mapa ilustrado», hay un plazo máximo de carga y el mapa nace encuadrado en el campus (24 teselas por carga en vez de ~210). El ciclo de vida del mapa está en `hooks/useMapaMapLibre.ts`. Resumen en `docs/tickets/FE-020.md`.
- FE-018 — puntos de árbol compartidos y carga del mapa con forma (Issue #34): un solo `PuntoArbol` para las tres vistas (en Calles y Satélite, marcadores HTML) y un esqueleto de carga con la silueta de los sectores, la frase a la vista, los botones de vista en su sitio y sin parpadeo (espera de 200 ms, mínimo de 400 ms y fundido). La silueta sale de los sectores cargados o de la última que recordó el navegador. Resumen en `docs/tickets/FE-018.md`.
- FE-024 — árbol de la portada y símbolo del censo en colores de árbol: rejilla de 48 x 48, copa redonda en 4 verdes con contorno, tronco alto y recto con 3 ramas que entran en la copa, raíces cortas, sombra de suelo chica y 2 hojas sueltas; sprites con verde propio por especie y un rasgo de acento; símbolo y favicon en verdes de follaje y marrón de tronco, con insignia amarilla y azul; tokens en `src/styles/follaje.tokens.css` y contraste por tema verificado. FE-022 reemplazará el símbolo. Resumen en `docs/tickets/FE-024.md`.
- FE-019 — paleta institucional UPeU en la interfaz (#003366, #009fe3, #ffdb0a, #f7a800), con tokens `--upeu-*`, alias de realce y series, y un test de contraste WCAG en los 2 temas; sprites, árbol animado y entrada conservan la paleta del GIF. Resumen en `docs/tickets/FE-019.md`.
- FE-016 — la variante alterna de la entrada es interactiva (Issue #30): cada frase espera a que la persona avance (o avanza sola a los 4 s), una pregunta con dos opciones (sin respuesta a los 9 s se toma la opción por defecto), cursor propio con puntero fino, tipeo sintetizado y una celebración al elegir la primera opción. Resumen en `docs/tickets/FE-016.md`.
- FE-009 — CO₂ simulado y gráficos de CO₂ en Cifras (Issue #19): contrato 0.5.0, etiqueta «Simulado» en la cartilla y 4 gráficos en `/cifras`. Resumen en `docs/tickets/FE-009.md`.
- DOC-004 — nombre público y docs neutras (Issue #16): «Censo arbóreo UPeU Lima» en lo que se exporta, ARQUITECTURA sin rastros del proceso (la tabla de estado pasó a este archivo) y el exportador de la entrega en código 0. Resumen en `docs/tickets/DOC-004.md`.
- DOC-003 — docs públicas neutras y marcas de exportación para la entrega limpia (Issue #15): `export-ignore` de los archivos del proceso, `docs/requerimientos.md` v0.3 literal, README con enlaces solo a lo que se exporta y `.codex/` en `.gitignore`. Resumen en `docs/tickets/DOC-003.md`.
- FE-008 — remake del front v1 (Issue #13, PR #14 en borrador): sistema de diseño, Inicio completo, cápsulas «?» y «Sobre este árbol», Explorar y Cifras. Resumen en `docs/tickets/FE-008.md`.
- FE-006 — árboles destacados (Issue #11): estrella en el mapa (más grande y por encima), orden y leyenda en el panel del sector, texto accesible con el motivo e insignia en la cartilla. Resumen en `docs/tickets/FE-006.md`.
- FE-007 — rutas y página de Inicio (Issue #9). Resumen en `docs/tickets/FE-007.md`.
- FE-005 — front v1 completo, por fases. **Fases A, B y C hechas** (PR #8 en borrador, Issue #7): recorrido mapa → sector → árbol con mocks, panel con la lista, cartilla de 19 campos, tokens y fuentes, estado en la URL y nombre público «Censo arbóreo UPeU Lima». La fase B verificó el recorrido con la API real, el celular y la accesibilidad. La fase C suma la entrada al mapa con 2 variantes que se sortean en cada carga. Falta la fase D (cierre). Resumen en `docs/tickets/FE-005.md`.
- Antes: FE-002 — mapa de sectores, tema y variantes (mergeado, #6); DOC-002 — arquitectura escrita (mergeado, #4); FE-001 — base del front (mergeado, #2).

## Siguiente ticket
- Exportar a `Aquino45/censo-arboreo-frontend` con el exportador del contexto (la hace una persona).
- Cuando el back publique cápsulas y fichas de especie, comprobar la cartilla con la API real.
- FE-005, fase D: cierre, con `build` + `preview` y la revisión final (FE-003 y FE-004 quedan como anexos).

## Estado actual frente al objetivo (11/10/2026)
| Pieza | Hoy |
|---|---|
| `src/config/`, `src/styles/` (tema oscuro y claro, escala, movimiento y botones), `App.tsx`, `src/test/`, `scripts/verificar-colores.mjs` | existen |
| `src/api/` (cliente y tipos generados del contrato 0.7.0), `src/mocks/`, `npm run contrato:tipos` | existen |
| `modulos/mapa/`, `modulos/tema/`, `compartido/` (estados, hooks y caché del campus), regla de ESLint de fronteras | existen |
| `modulos/cartilla/` (19 campos, cápsulas «?» y «Sobre este árbol») | existe |
| `modulos/entrada/`, `lib/elegirVariante` y las tablas de pesos | existen |
| `modulos/armazon/`, `modulos/inicio/`, `modulos/explorar/`, `modulos/cifras/` | existen |
| Animación de cierre del árbol de Inicio (`modulos/inicio/componentes/`) | existe |
| `compartido/cortinaHojas/` (cortina de hojas pixel reutilizable) y la secuencia de la variante alterna de la entrada | existen |

## Pendiente fuera de este repo
- Protección de `main` (PR obligatorio con aprobación de Code Owner, solo squash) y agregar `lint`, `tests` y `build` como checks obligatorios.
- Aprobar en el PR de FE-002 el color nuevo `--superficie-clara` del tema claro.

## Al arrancar una sesión
`docs/ESTADO.md` → `git log --oneline -5` → `git status` → canario.
- FE-023 — portada con las cifras arriba y el mapa debajo, y «Especies principales por zona» en lugar de «Árboles destacados» (por especie y zona, sin enlaces a árboles). Resumen en `docs/tickets/FE-023.md`.
- FE-025 — la pantalla Explorar pasa de árboles a especies por sector (`/especies`, menú «Especies»). Resumen en `docs/tickets/FE-025.md`.
