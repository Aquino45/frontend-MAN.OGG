# FE-mapa-satelite-primero — El mapa abre en Satélite y, si no carga, cae al Ilustrado

**Estado:** EN REVISIÓN
**Presupuesto:** S
**Pasadas máx.:** 2
**Herramienta:** Claude Code (Risc117)
**Agente:** orquestador
**Rama:** `ticket/FE-mapa-satelite-primero`, desde `origin/main` (c4cc0ce)
**Canario:** sin palabra asignada al despachar
**Issue:** (pendiente)

## Objetivo
El selector de estilo del mapa pasa a «Satélite, Calles, Ilustrado», `/mapa` abre en Satélite y, si las teselas del satélite no cargan, el mapa cae solo al Ilustrado con un aviso breve, sin dejar el mapa en blanco. Solo cambian el valor por defecto, el orden y la caída: el sector y el árbol de la URL (`?sector=1&arbol=S01-A164`) no se tocan.

## Decisiones
1. Hoy el estilo del mapa no vive en la URL ni en `sessionStorage` (solo `?sector` y `?arbol`); no se agrega persistencia nueva.
2. Sin clave de Esri no hay satélite: el estilo por defecto sigue siendo Ilustrado (así no se pide ningún mapa externo de más).
3. La caída aplica solo al satélite; Calles conserva su aviso con «Reintentar» y «Ver el mapa ilustrado».
4. Elegir Satélite a mano vuelve a intentar la carga (y a caer con el aviso si falla otra vez).

## Archivos permitidos
- `docs/tickets/FE-mapa-satelite-primero.md`, `docs/ESTADO.md`
- `src/config/satelite.ts`
- `src/modulos/mapa/vistas/VistaMapa.tsx` (+ tests), `src/modulos/mapa/hooks/useVistaDelMapa.ts`, `src/modulos/mapa/componentes/EsqueletoVistaMapa.tsx`
- `src/modulos/mapa/satelite.estilos.css`

## Criterios de aceptación
1. Los botones salen en el orden Satélite, Calles, Ilustrado.
2. Con clave de Esri, `/mapa` abre en Satélite; sin clave, en Ilustrado.
3. Si el satélite falla, o no muestra nada en `SATELITE_PLAZO_FALLBACK_MS`, el mapa pasa al Ilustrado y avisa con un `role="status"`; elegir Satélite de nuevo lo intenta otra vez.
4. `?sector=` y `?arbol=` siguen abriendo el sector y la cartilla.
5. `npm test`, `lint`, `tipos`, `formato:verificar`, `verificar:colores` y `build` en verde.

## Resumen
- Orden Satélite, Calles, Ilustrado y Satélite por defecto con clave (`config/satelite.ts`, `VistaMapa.mapaReal.test.tsx`); sin clave abre en Ilustrado (mismo test).
- Caída al Ilustrado por fallo del mapa o por `SATELITE_PLAZO_FALLBACK_MS` (6 s), con aviso `role="status"`; elegir Satélite a mano reintenta (`useVistaDelMapa.ts`, `VistaMapa.caidaSatelite.test.tsx`, 8 tests).
- Un enlace `?sector=1&arbol=S01-A164` conserva su selección (`VistaMapa.caidaSatelite.test.tsx`).
- Orden o defecto repetidos: solo el esqueleto (`EsqueletoVistaMapa.tsx` fijaba «ilustrado», ahora recibe la vista); README y leyenda no los mencionan; `docs/ESTADO.md` actualizado.
- `npm test` 1609 pasan y 2 omitidos; `lint`, `tipos`, `formato:verificar`, `verificar:colores` y `build` en verde.
- Carga inicial de `/mapa` en Satélite (build de producción con mocks, Edge headless sin limitar la red, 3 corridas): canvas visible a ~2,1 s (2,09, 2,17, 2,09 s); primera tesela de Esri a ~1,4–1,7 s. No supera 3 s; con la API real y red lenta puede variar (sin verificar).
- Hice fuera de lo pedido: los tests `VistaMapa.carga` y `VistaMapa.conteos` ahora fijan `VITE_ESRI_CLAVE=''` para no depender del `.env` local.
- Zapatito roto · FE-mapa-satelite-primero · (sin palabra asignada)
