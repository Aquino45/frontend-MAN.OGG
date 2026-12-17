# FE-placas-en-panel-censo — «Placas QR» como sección del panel del censo

**Estado:** EN REVISIÓN
**Presupuesto:** M
**Pasadas máx.:** 2
**Herramienta:** Claude Code (Risc117)
**Agente:** principal
**Rama:** `ticket/FE-placas-en-panel-censo` (desde `ticket/FE-admin-placas-login`, PR #56)
**Canario:** Jockington
**Issue:** #61

## Objetivo
Entrar a las placas QR desde el panel del censo (el de «Cargar planilla», en el back, `ADMIN_RUTA`) con la sesión que ya se tiene ahí, sin un segundo login. El generador sigue siendo `src/modulos/placas`.

Depende del ticket del back BE-placas-en-panel (Issue #104, PR backend #105, desde `ticket/BE-admin-placas`, PR backend #101): el enlace «Placas QR» en el panel y el paso de la sesión al front con un token de `crear_token`, en el fragmento de la URL.

## Archivos permitidos
- `src/modulos/placas/**`
- `src/config/placas.ts`, `src/config/constantes.ts`
- `src/api/clienteAdmin.ts`, `src/api/clienteAdmin.test.ts`, `src/api/formato.ts` (sin el login ni su validador)
- `src/mocks/index.ts`
- `src/App.placas.test.tsx`
- `docs/tickets/FE-placas-en-panel-censo.md`, `docs/CANARIOS.md`, `docs/ESTADO.md`, `docs/ARQUITECTURA.md`

## Criterios de aceptación
1. Llegando desde el panel, `/administracion/placas` abre el generador sin pedir usuario ni contraseña (test).
2. El token se borra de la URL al leerlo y se guarda solo en `sessionStorage`, nunca en `localStorage` (test).
3. Sin sesión, o vencida o rechazada, no hay formulario: se avisa y se enlaza al panel (`VITE_URL_PANEL`) (test).
4. El login propio de placas (`AccesoAdmin`) ya no existe.
5. La ruta `/administracion/placas` se mantiene: es el destino del enlace del panel.
6. Se conservan los avisos: en revisión, su QR da 404; sin ubicar, no sale en el mapa (tests).
7. `npm test`, `npm run lint`, `npm run tipos`, `npm run formato:verificar`, `npm run verificar:colores` y `npm run build` en verde.

## Resumen
- La sesión llega del panel en `#token=…&expira_en=…&usuario=…`; `tomarSesionDelEnlace` la guarda solo en `sessionStorage` y borra el fragmento (`src/modulos/placas/lib/sesion.ts`, `sesion.test.ts`, `VistaPlacas.test.tsx`, `App.placas.test.tsx`).
- Se quitó el login propio: `AccesoAdmin`, `iniciarSesionAdmin`, `esTokenDeAdmin`, `tokenDeAdminMock` y sus textos. Sin sesión, `SinSesion` enlaza a `VITE_URL_PANEL`.
- `/administracion/placas` se mantiene: es el destino del enlace del panel, no una redirección.
- Avisos conservados y probados: en revisión, su QR da 404; sin ubicar, no sale en el mapa (`VistaPlacas.test.tsx`).
- `npm test` (1644 pasan, 2 omitidos), `npm run lint`, `npm run tipos`, `npm run formato:verificar`, `npm run verificar:colores` y `npm run build`, en verde.
- No se probó a mano contra el back ni en el navegador (sin verificar). Con mocks, para abrir la página a mano hay que añadir el fragmento a la URL.
- Hice fuera de lo pedido: nada.
- Consumo: 1 pasada.
- Zapatito roto · FE-placas-en-panel-censo · Jockington
