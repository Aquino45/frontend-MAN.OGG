# FE-admin-placas-qr — Generador de placas de madera con QR

**Estado:** EN REVISIÓN
**Presupuesto:** M
**Herramienta:** Claude Code (Risc117)
**Rama:** `ticket/FE-admin-placas-qr`
**Canario:** Seam
**Issue:** #53

## Objetivo
Generar las placas de madera (980×1480) con el QR de cada árbol, de a una (PNG) o en bloque por sector y rango de códigos (.zip), y que ese QR (`<sitio>/arbol/<código>`) abra la ficha.

## Archivos permitidos
- `src/modulos/placas/**`, `src/config/placas.ts`, `src/modulos/mapa/vistas/VistaFichaArbol.tsx`, `src/App.placas.test.tsx`
- `src/App.tsx`, `src/config/{entorno.ts,entorno.test.ts,constantes.ts}`, `src/modulos/{mapa,cartilla}/index.ts`, `src/styles/tokens.css`
- `.env.example`, `package.json`, `package-lock.json`, `docs/{ARQUITECTURA,ESTADO,CANARIOS}.md`, este ticket

## Criterios de aceptación
1. Placa individual con buscador, código y nombre editables, QR automático y PNG (`VistaPlacas.test.tsx`).
2. Bloque por sector y rango, con progreso, aviso de códigos que no existen y un PNG por árbol en el .zip (`VistaPlacas.test.tsx`, `rango.test.ts`, `archivos.test.ts`).
3. La URL base del QR sale de `VITE_URL_SITIO` (`entorno.test.ts`, `pintarPlaca.test.ts`).
4. `/arbol/<código>` abre la ficha (`App.placas.test.tsx`).
5. «Solo para admins» (decidido con Risc117 el 16/12/2026): el front no tiene cuentas, así que la ruta `/administracion/placas` solo existe con `VITE_PLACAS_ACTIVAS=true`; en el sitio público va apagada.

## Uso (administración)
En el `.env` local: `VITE_PLACAS_ACTIVAS=true` y `VITE_URL_SITIO=<dirección pública>`; `npm run dev` y abrir `/administracion/placas`.

## Límites conocidos
- Solo entran los árboles publicados (es lo que entrega la API).
- Cada PNG pesa unos 3 MB: el sector más grande (386 placas) da un .zip de 1,2 GB, en 37 s en Edge.
- La ficha que abre el QR es la de la especie, la misma del mapa.
- Con el generador apagado el build igual emite su chunk y la imagen; no hay ruta que los cargue.

## Ticket propuesto para backend-MAN.OGG (no creado)
**Acceso de administración y árboles no publicados para las placas.** (a) Forma de saber si hay una sesión de admin (o llevar el generador al panel de Django), y (b) listado autenticado de árboles por sector y rango de códigos que incluya los «en revisión» y «sin ubicar», con su nombre común. Antes de imprimir sus placas hay que decidir qué muestra la ficha de un árbol no publicado.

## Resumen
- Hecho: generador en `src/modulos/placas/` y ruta `/arbol/:codigo`; `npm test`, `lint`, `tipos`, `formato:verificar` y `verificar:colores` en verde.
- Probado en Edge contra la API local (1135 árboles): el QR del PNG y del .zip decodifica a `<sitio>/arbol/<código>`.
- Hice fuera de lo pedido: la ruta `/arbol/:codigo` (no existía y el QR la necesita).
- Zapatito roto · FE-admin-placas-qr · Seam
