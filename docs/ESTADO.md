# ESTADO — frontend-MAN.OGG

Actualizado: 12/10/2026 (ticket FE-011, en revisión).
Actualizado: 12/10/2026 (ticket FE-016, en revisión).
Actualizado: 28/11/2026 (ticket FE-018, en revisión).
Actualizado: 04/12/2026 (tickets FE-019 y FE-024, en revisión).
Actualizado: 09/12/2026 (ticket FE-026, en revisión).
Actualizado: 09/12/2026 (ticket FE-027, en revisión).
Actualizado: 09/12/2026 (ticket FE-028, en revisión, solo local).
Actualizado: 09/12/2026 (ticket FE-030, en revisión, solo local).
Actualizado: 09/12/2026 (ticket FE-031, en revisión, solo local).
Actualizado: 09/12/2026 (ticket FE-032, en revisión, solo local).
Actualizado: 09/12/2026 (ticket FE-033, en revisión, solo local).
Actualizado: 09/12/2026 (ticket FE-034, en revisión, solo local).
Actualizado: 09/12/2026 (ticket FE-035, en revisión, solo local).
Actualizado: 09/12/2026 (ticket FE-036, en revisión, solo local).
Actualizado: 09/12/2026 (ticket FE-037, en revisión, solo local).
Actualizado: 09/12/2026 (ticket FE-038, en revisión, solo local).
Actualizado: 09/12/2026 (ticket FE-039, en revisión, solo local).
Actualizado: 09/12/2026 (ticket FE-040, en revisión, solo local).
Actualizado: 09/12/2026 (ticket FE-041, en revisión, solo local).
Actualizado: 09/12/2026 (ticket FE-042, en revisión, solo local).
Actualizado: 09/12/2026 (ticket FE-043, en revisión, solo local).
Actualizado: 09/12/2026 (ticket FE-044, en revisión, solo local).
Actualizado: 10/12/2026 (ticket FE-058, en revisión, solo local).
Actualizado: 10/12/2026 (tickets FE-060, FE-061 y FE-062, en revisión, solo local).
Actualizado: 10/12/2026 (ticket FE-063, en revisión, solo local).

## Dónde estamos
- FE-cifras-graficos (en revisión): la dona de Cifras suma «en revisión» y hay un gráfico nuevo de distribución de alturas. Resumen en `docs/tickets/FE-cifras-graficos.md`.
- FE-067 (en revisión, solo local): fotos de especie en la cartilla. Depende de BE-047 y de cargar las fotos en la base local.
- FE-066 — introducción de Colaboradores sin el nombre interno. Resumen en `docs/tickets/FE-066.md`.
- FE-065 — un color por sector (azul, verde, ámbar, morado, coral) en el mapa de Inicio y el principal. Pendiente: el rótulo «Sector 4» cae sobre el Sector 5. Resumen en `docs/tickets/FE-065.md`.
- FE-064 — nuevo subtexto de la portada. Resumen en `docs/tickets/FE-064.md`.
- FE-063 — portada «Biblioteca de árboles» con subtexto nuevo; cabecera con la UPeU primero (también en el celular, en dos filas) y tabulación en orden visual. Resumen en `docs/tickets/FE-063.md`.
- FE-062 — en el Top 10 de Cifras compiten solo las especies identificadas; «No identificado» va aparte y atenuado debajo. Resumen en `docs/tickets/FE-062.md`.
- FE-061 — los gráficos por especie de Cifras son un Top 10 por árboles, altura promedio y CO₂ (solo especies con dato), sin botón; reemplaza a FE-059. Resumen en `docs/tickets/FE-061.md`.
- FE-060 — los tests del mapa ya no dependen de un `.env` local: `npm test` pasa como en el CI. Resumen en `docs/tickets/FE-060.md`.
- FE-058 — rediseño de Cifras (rama `ticket/FE-041-conteos-una-linea`, solo local): tarjetas con conteo de 800 ms, dona de vivos y muertos, barras apiladas por sector, barras y alturas por especie, «CO₂ almacenado (total)», tabla desplegable en cada gráfico y esqueleto. Mismas fuentes y cálculos. Resumen en `docs/tickets/FE-058.md`.
- **Sin páginas en blanco (FE-057):** el cliente rechaza un 200 con formato fuera de contrato (las vistas muestran su error), hay un límite de error por ruta y el vigilante de Vite espera a que termine la escritura (`awaitWriteFinish`), que era la causa de las páginas en blanco en desarrollo.
- **Salida del easter egg (FE-053, FE-056):** al terminar (10 s o Escape) la capa entera se funde en 700 ms (200 ms con «reducir movimiento») y la música baja su volumen. El vidrio roto de FE-053 se quitó en FE-056.
- **Música del easter egg (FE-052):** el video de YouTube `k22qHUma93k` (youtube-nocookie, IFrame Player API cargada solo al aparecer el easter egg) reemplaza al mp3 local; botón «Reproducir música» si el navegador bloquea el audio, crédito con enlace, y se destruye al cerrarse. Créditos y privacidad en `docs/LICENCIAS.md`.
- **Franja de Colaboradores (FE-048):** el título pasó de rótulo pequeño a h2 grande «Colaboradores»; el logo de cada tarjeta queda centrado y sin desbordar (medido en navegador a 360, 820 y 1366 px, en claro y oscuro).
- **Equipo de Colaboradores (FE-047):** la docente es «M.Sc.»; Desarrollo lleva las etiquetas «Deb 1»/«Deb 2» (campo `etiqueta` de los datos); «Levantamiento de campo» muestra 5 grupos como tarjetas (`subgrupos` en `config/colaboradores.ts`).
- **Colaboradores (FE-046):** vuelve la cuadrícula de niveles (la pirámide de FE-045 se revirtió); el nivel «Escuela» se llama «Escuela Profesional»; el equipo trae los nombres reales (asesoría, desarrollo y 19 de apoyo de campo) sin marcas «Provisional».
- **Total por sector desde /conteos (FE-044):** el mapa de sectores de Inicio escribe en cada polígono «N árboles» (vivos + muertos de `/conteos`) y, si hay muertos, «(N muertos)» en una segunda línea más pequeña; el nombre accesible de cada sector (Inicio y `/mapa`) dice lo mismo. Mientras `/conteos` carga o si falla, cada sector muestra solo su nombre. `total_arboles` de `/sectores` ya no se usa en esos textos.
- **Portada sin insignia (FE-043):** se quitó la insignia «Especies registradas» (el óvalo con el número) de la portada de Inicio, con su componente, estilos, textos, tokens y la prop que la alimentaba. «El censo hoy» sigue mostrando el número de especies y la lista de especies por zona no cambió.
- **Conteos en una línea (FE-041):** Cifras, la cartilla de especie y el panel del sector muestran «N árboles (N muertos)» (total = vivos + muertos; sin muertos, solo «N árboles») y, aparte, «N en revisión» si hay. Las tarjetas de especie (panel y `/especies`) dicen «N ejemplares (N muertos)». Las tablas de Cifras (por sector y por especie) y la franja de la cartilla también usan «N árboles (N muertos)», así que sus sumas coinciden con el número grande del resumen. «Sin ubicar» ya no se muestra en la interfaz.
- **Colaboradores (FE-040):** orden definitivo de los logos institucionales en niveles con subtítulo (desde FE-042, 4: Universidad, Sostenibilidad, Facultad, Escuela; «Operaciones» se quitó por no tener logo), sin marca de nivel provisional. Una franja al final de Inicio con el título de sección «Colaboradores» (FE-048) reutiliza el mismo componente y los mismos datos (`config/colaboradores.ts`) y enlaza a `/colaboradores`.
- **Conteos de árboles (FE-039):** `/conteos` (contrato 0.10.0) da, por sector y especie, los vivos (publicados y sin ubicar), muertos y en revisión. Cifras, la cartilla de especie, el panel del sector y `/especies` muestran sus conteos (desde FE-041, en una sola línea: ver la entrada de arriba); «ejemplares» son los vivos. Una especie sin árbol publicado sale con sus conteos y sin botón de cartilla. Si `/conteos` falla, solo ese bloque muestra el error con «Reintentar». **Inicio («El censo hoy») no cambió:** cuenta los árboles publicados, así que su total puede diferir de los vivos de Cifras (otro ticket).
- **Mapa real (RF-10):** junto al mapa ilustrado, las vistas «Calles» (teselas de OpenStreetMap, sin clave) y «Satélite» (Esri World Imagery, solo con `VITE_ESRI_CLAVE`), con los mismos sectores y árboles: límite continuo si el sector es real y punteado si es provisional, nombre de cada sector, y los árboles con el mismo punto del mapa ilustrado (`PuntoArbol`, montado en marcadores HTML de MapLibre): cascada al entrar al sector, hover y resaltado sincronizados con la lista, foco y apertura con clic, Enter o espacio, y estrella en los destacados. Sin clave no hay satélite ni errores. Va en su propio chunk (`MapaReal`, MapLibre 6.11.2) y solo se descarga al activar una de las dos vistas; con «reducir movimiento» la cámara salta. Atribución visible: «© OpenStreetMap» en las dos vistas y la de Esri en el satélite.
- **Marca:** logo «Vivero» redibujado (copas redondas y completas, tres baldosas que no se pisan, favicon de 16 y 32 px) y de vuelta en la cabecera con la co-marca UPeU de 32 px y su resguardo (solo desde 32rem); entrada corta del logo al abrir el sitio y hover de 2 px, apagados con «reducir movimiento». El horizonte de copa lleva el color de la sección de arriba y se ve igual en todos los cortes.
- **Portada (FE-026):** banner a todo ancho con la foto del campus y un degradado azul a la izquierda; título, frase y botones sobre el degradado (desde FE-043, sin la insignia «Especies registradas» que iba arriba a la derecha). El árbol pixelado ya no está en la portada (el componente sigue en el repo, sin montar).
- **Rutas** con `react-router`: `/` Inicio, `/mapa` el mapa y la cartilla (con `?sector=&arbol=`), `/especies` Especies (`/arboles` redirige), `/cifras` Cifras y una página «no encontrada» para lo demás. Los enlaces viejos `/?sector=…` o `/?arbol=…` redirigen a `/mapa` con la misma consulta. Una sola cabecera (marca, Inicio · Mapa · Especies · Cifras, con «Menú» en celular, y el tema) y un pie con el crédito de OpenStreetMap (ODbL).
- **Página de Inicio:** portada, las cifras del censo calculadas desde la API (total de árboles, sectores y especies identificadas), el mapa compacto de los 5 sectores (cada uno enlaza a `/mapa?sector=<id>`, con su total de árboles) y las especies principales de cada zona (hasta 3 por zona; la tarjeta enlaza al sector, no a árboles). Cada bloque tiene su esqueleto de carga y su error con «Reintentar». La entrada animada sale solo al abrir el sitio en Inicio.
- **Especies (`/especies`):** una tarjeta por especie y sector, con nombre común, nombre científico, sector y número de ejemplares; sin enlaces ni códigos de árbol. Buscador por nombre común o científico y filtro por sector, guardados en la URL; contador y vacío con «Limpiar filtros». Los enlaces viejos a `/arboles` redirigen.
- **Cifras (`/cifras`):** solo información general y por especie (FE-032), sin filtros ni nada por árbol: resumen (árboles, especies y sectores), árboles y especies por sector, ejemplares por especie, y por especie la altura promedio con mínimo y máximo y el CO₂ total; los árboles sin dato de CO₂ se cuentan aparte y se avisa que no se suman. Barras en CSS con el valor escrito y una tabla en texto bajo cada gráfico. Las especies se cuentan igual que en «El censo hoy» de Inicio (`claveDeEspecie`), que enlaza a Cifras. Las URLs viejas con `?sector=&especie=&metrica=` se ignoran.
- **Cápsulas «?» y «Sobre este árbol»:** en la cartilla, un botón «?» junto a cada dato con ayuda abre una burbuja con el texto de la API (hover solo con cursor fino; clic, toque, Esc, clic fuera o foco que se va la cierran; una a la vez). La sección «Sobre este árbol» explica el estado, el motivo si es destacado y la ficha de la especie si viene; si no hay nada que decir, no sale. Tipos del contrato 0.7.0; la API real aún no publica cápsulas ni fichas, y con ella la cartilla queda sin botones ni sección.
- **Sistema de diseño:** escala tipográfica, espaciado base 4, radios, una sola sombra, duraciones y curvas en tokens; botones y estados de carga, vacío y error compartidos; 360 px sin cortes; con movimiento reducido no hay animaciones.
- **Caché del campus:** sectores y árboles se piden una vez para todo el sitio, vencen a los 5 minutos y «Reintentar» invalida esa parte y avisa a los hooks montados.
- **Tipografía:** las etiquetas usan `--fuente-etiqueta` (Bricolage 600, mayúsculas y espaciado).
- El front muestra el **mapa ilustrado de los 5 sectores**, dibujado desde los polígonos del contrato: hover, teclado y toque resaltan un sector y atenúan los demás; click o Enter **entran** al sector (el mapa se acerca, los demás quedan atenuados) y abren su panel con la lista de árboles, que también se dibujan como puntos en su posición real. Los límites provisionales van punteados.
- **Cartilla del árbol** con los 19 campos (foto, indicadores de altura, copa y DAP, CO₂ y estados), con «Sin dato» donde falta un valor. El sector y el árbol abiertos viven en la URL (`?sector=<id>&arbol=<codigo>`), y «atrás» y `Esc` los cierran.
- Con mocks solo el sector 1 trae árboles (S01-A001 y S01-A012 tienen cartilla; A002 y A015 dicen «No encontramos el árbol»; son mocks con la forma del contrato 0.7.0). El nombre público es «Censo arbóreo UPeU Lima».
- **Tema claro y oscuro:** arranca según el sistema y el interruptor lo recuerda en el navegador.
- **Variantes de adorno:** `lib/elegirVariante` con tablas de pesos (frases de carga y glifos decorativos).
- Tipos generados del contrato (`npm run contrato:tipos`), cliente de la API con mocks (`VITE_USAR_MOCKS`) y regla de ESLint de fronteras entre módulos.
- Hito M0 (disciplina) en curso.

## Último ticket
- FE-038 — página «Colaboradores» (rama `ticket/FE-038-colaboradores`, desde FE-037, solo local): `/colaboradores`, quinto enlace del menú. Introducción, logos institucionales por niveles (provisionales y marcados como tales), equipo (asesora, desarrollo de la página, apoyo de campo en lista; nombres «por definir») y el pie «Hecho por alumnos de la promoción 2026 de Ingeniería Ambiental». Todo sale de `src/config/colaboradores.ts`. Logos WebP con fondo transparente en `src/assets/colaboradores/` (claro y oscuro). Resumen en `docs/tickets/FE-038.md`.
- FE-037 — fuentes por sitio (rama `ticket/FE-037-fuentes-por-sitio`, desde FE-036, solo local): la cartilla de especie muestra una sola línea «Fuentes: …» al final, con solo el nombre de cada sitio (tabla de nombres en `src/config/fuentes.ts`, o lo anterior a los dos puntos, o el dominio sin «www.»), sin duplicados y con enlaces accesibles en pestaña nueva. Resumen en `docs/tickets/FE-037.md`.
- FE-036 — historia y datos curiosos de la ficha (rama `ticket/FE-036-historia-y-datos-curiosos`, desde FE-035, solo local): contrato 0.9.0; la cartilla de especie muestra `ficha.historia` y `ficha.datos_curiosos` (lista) con su fuente. «No identificado» no lleva esas dos secciones; una especie identificada sin ficha (o sin historia o sin datos) sigue con «Pendiente de redactar». Resumen en `docs/tickets/FE-036.md`.
- FE-035 — «No identificado» al final (rama `ticket/FE-035-no-identificado-al-final`, desde FE-034, solo local): en la lista de especies del panel del sector la tarjeta «No identificado / Por verificar» va siempre al final, sin importar sus ejemplares; el resto sigue de más a menos. Se reconoce con `ESPECIE_SIN_IDENTIFICAR` (constantes). Resumen en `docs/tickets/FE-035.md`.
- FE-034 — sin «Simulado» en el CO₂ (rama `ticket/FE-034-sin-co2-simulado`, desde FE-033, solo local): la cartilla de especie y Cifras ya no muestran la etiqueta «Simulado», la nota «Incluye N valores simulados» ni el aviso de borde punteado; si la API manda `co2_simulado: true`, la interfaz lo ignora. Se conserva «N árboles sin dato de CO₂ no se suman» (en Cifras también como nota bajo el gráfico de CO₂). Resumen en `docs/tickets/FE-034.md`.
- FE-033 — el panel del sector lista especies (rama `ticket/FE-033-panel-por-especie`, desde FE-032, solo local): salen los botones de especie y la lista de árboles con código; ahora hay una tarjeta por especie (sprite, nombre común, científico y «N ejemplares», de más a menos) con `aria-pressed`. Elegirla resalta con estrella todos sus árboles (Ilustrado, Calles y Satélite) y abre la cartilla con un árbol representativo (el primero con foto o, si no, el primero por código; su código solo va en la URL); elegir otra mueve el resaltado y volver a elegir la misma lo quita. Resumen en `docs/tickets/FE-033.md`.
- FE-032 — Cifras solo generales y por especie (rama `ticket/FE-032-cifras-por-especie`, desde FE-031, solo local): salen los filtros, DAP, dispersión, histograma, mapa de calor, nativas, estado, CO₂ y captura por sector y el ranking de árboles; entran el resumen, la distribución por sector y las cifras por especie. Inicio y Cifras cuentan las especies con `contarEspecies`. Resumen en `docs/tickets/FE-032.md`.
- FE-031 — easter egg del árbol pixelado (rama `ticket/FE-031-easter-egg-arbol-pixelado`, desde FE-030, solo local): al cambiar de ruta (Inicio, Mapa, Especies, Cifras) hay 0,777 % de que salga el árbol centrado con «El hombre olvidado», sin conversación; se cierra solo a los 10 s (`EASTER_EGG_DURACION_MS`, FE-049/FE-050) mostrando el versículo Josué 1:9 (`EASTER_EGG_VERSICULO`), con Escape o al navegar. Versículo en Cormorant Garamond (autohospedada, OFL) y 12 hojas que caen (FE-051); licencias en `docs/LICENCIAS.md`. Nunca al cargar la página, azar inyectable (`aleatorioEasterEgg` en `App`), música tras un gesto y a volumen 0,4, quieto con «reducir movimiento». Resumen en `docs/tickets/FE-031.md`.
- FE-029 — resaltado por especie en la vista del sector (rama `ticket/FE-029-resaltado-por-especie`, desde FE-028, solo local): sale la estrella fija y la etiqueta «Destacado» del mapa y la lista del sector; un selector «Especies del sector» (con conteo) resalta con estrella todos los árboles de la especie elegida, en el mapa ilustrado, Calles y Satélite. `destacado` sigue en el contrato y en la cartilla. Resumen en `docs/tickets/FE-029.md`.
- FE-030 — cartilla por especie (rama `ticket/FE-030-cartilla-por-especie`, desde FE-029, solo local): la cartilla muestra solo la especie del árbol (nombres, ejemplares, foto, altura promedio/mínima/máxima y CO₂ total calculados de la API); abrir un árbol resalta su especie. Historia y datos curiosos son texto provisional «Pendiente de redactar» hasta que el back traiga los campos (borrador BE-032 en el back). Resumen en `docs/tickets/FE-030.md`.
- FE-028 — un color por sector en el mapa (rama `ticket/FE-028-colores-de-sector`, desde FE-027, solo local): paleta de 8 colores en `src/styles/sectores.tokens.css`, el color sale del id del sector, relleno semitransparente y borde del mismo color en el mapa ilustrado, Calles y Satélite, y una leyenda con el nombre y color de cada sector. Resumen en `docs/tickets/FE-028.md`.
- FE-027 — sin datos de ejemplo: contrato 0.7.0 (el campo `demo` sale de `Arbol` y `ArbolResumen`), el contador de Inicio muestra solo el total de la API, y desaparecen el sello, las etiquetas, el filtro de origen, la separación campo/ejemplo en Cifras, la nota del pie y los mocks demo (el mock completo es ahora un árbol ordinario). Resumen en `docs/tickets/FE-027.md`.
- FE-026 — portada estilo banner: foto `src/assets/fondo-upeu.jpeg`, degradado azul, contador de árboles desde la API y sin el árbol pixelado. Resumen en `docs/tickets/FE-026.md`.
- FE-018 — puntos de árbol compartidos y carga del mapa con forma (Issue #34): un solo `PuntoArbol` para las tres vistas (en Calles y Satélite, marcadores HTML) y un esqueleto de carga con la silueta de los sectores, la frase a la vista, los botones de vista en su sitio y sin parpadeo (espera de 200 ms, mínimo de 400 ms y fundido). La silueta sale de los sectores cargados o de la última que recordó el navegador. Resumen en `docs/tickets/FE-018.md`.
- FE-024 — árbol de la portada y símbolo del censo en colores de árbol: rejilla de 48 x 48, copa redonda en 4 verdes con contorno, tronco alto y recto con 3 ramas que entran en la copa, raíces cortas, sombra de suelo chica y 2 hojas sueltas; sprites con verde propio por especie y un rasgo de acento; símbolo y favicon en verdes de follaje y marrón de tronco, con insignia amarilla y azul; tokens en `src/styles/follaje.tokens.css` y contraste por tema verificado. FE-022 reemplazará el símbolo. Resumen en `docs/tickets/FE-024.md`.
- FE-019 — paleta institucional UPeU en la interfaz (#003366, #009fe3, #ffdb0a, #f7a800), con tokens `--upeu-*`, alias de realce y series, y un test de contraste WCAG en los 2 temas; sprites, árbol animado y entrada conservan la paleta del GIF. Resumen en `docs/tickets/FE-019.md`.
- FE-016 — la variante alterna de la entrada es interactiva (Issue #30): cada frase espera a que la persona avance (o avanza sola a los 4 s), una pregunta con dos opciones (sin respuesta a los 9 s se toma la opción por defecto), cursor propio con puntero fino, tipeo sintetizado y una celebración al elegir la primera opción. Resumen en `docs/tickets/FE-016.md`.
- FE-009 — CO₂ simulado y gráficos de CO₂ en Cifras (Issue #19): contrato 0.5.0, etiqueta «Simulado» en la cartilla y 4 gráficos en `/cifras` (la etiqueta y los avisos de simulado se quitaron en FE-034). Resumen en `docs/tickets/FE-009.md`.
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
| `src/api/` (cliente y tipos generados del contrato 0.9.0), `src/mocks/`, `npm run contrato:tipos` | existen |
| `modulos/mapa/`, `modulos/tema/`, `compartido/` (estados, hooks y caché del campus), regla de ESLint de fronteras | existen |
| `modulos/cartilla/` (19 campos, cápsulas «?» y «Sobre este árbol») | existe |
| `modulos/entrada/`, `lib/elegirVariante` y las tablas de pesos | existen |
| `modulos/armazon/`, `modulos/inicio/`, `modulos/explorar/`, `modulos/cifras/` | existen |
| Animación de cierre del árbol de Inicio (`modulos/inicio/componentes/`) | existe |
| `compartido/cortinaHojas/` (cortina de hojas pixel reutilizable) y la secuencia de la variante alterna de la entrada | existen |

## Pendiente fuera de este repo
- Back (datos): «Molle (Schinus molle)», 322 árboles, y «Molle (Schinus molle L)», 320, parecen la misma especie con dos nombres científicos (back local, 10/12/2026). Hay que revisarlo allí; el front no los unifica.
- Protección de `main` (PR obligatorio con aprobación de Code Owner, solo squash) y agregar `lint`, `tests` y `build` como checks obligatorios.
- Aprobar en el PR de FE-002 el color nuevo `--superficie-clara` del tema claro.

## Al arrancar una sesión
`docs/ESTADO.md` → `git log --oneline -5` → `git status` → canario.
- FE-023 — portada con las cifras arriba y el mapa debajo, y «Especies principales por zona» en lugar de «Árboles destacados» (por especie y zona, sin enlaces a árboles). Resumen en `docs/tickets/FE-023.md`.
- FE-025 — la pantalla Explorar pasa de árboles a especies por sector (`/especies`, menú «Especies»). Resumen en `docs/tickets/FE-025.md`.
