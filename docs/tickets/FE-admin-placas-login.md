# FE-admin-placas-login — Login de administración y listado del back en las placas

**Estado:** EN REVISIÓN (no fusionar antes que el PR #101 del back y el PR #54)
**Presupuesto:** M
**Pasadas máx.:** 2
**Herramienta:** Claude Code (Risc117)
**Agente:** orquestador
**Rama:** `ticket/FE-admin-placas-login` (sale de `ticket/FE-admin-placas-qr`, PR #54)
**Canario:** Tenna
**Issue:** #55

## Objetivo
Proteger el generador de placas con las cuentas del panel y elegir árboles y rangos desde el listado de administración del back (contrato 0.11.0), que incluye los que están en revisión o sin ubicar.

**Bloqueo:** no se mergea hasta que estén en `main` el PR #101 de backend-MAN.OGG y el PR #54 de este repo.

## Archivos permitidos
- `src/modulos/placas/**`, `src/config/{placas.ts,entorno.ts}`, `src/App.placas.test.tsx`
- `src/api/{schema.d.ts,clienteAdmin.ts,clienteAdmin.test.ts,formato.ts}`, `src/mocks/{index.ts,placas-admin.json}`
- `docs/{ARQUITECTURA,ESTADO,CANARIOS}.md`, este ticket

## Criterios de aceptación
1. Sin sesión, `/administracion/placas` solo muestra el login; la ruta sigue oculta sin `VITE_PLACAS_ACTIVAS=true`.
2. El token va en `Authorization: Bearer` y se guarda solo en `sessionStorage` (nunca `localStorage`).
3. La sesión se cierra al vencer el token y ante un 401 o 403.
4. Árboles y rangos salen de `GET /admin/sectores/{id}/arboles`, con los en revisión y sin ubicar.
5. Aviso de 404 para los no publicados (en revisión) y aviso aparte para los sin ubicar.
6. Tipos regenerados del contrato 0.11.0; `npm test`, `lint`, `tipos` y `build` en verde.

## Notas
- Un árbol **publicado** sin ubicar sí tiene cartilla (`publicados()` del back solo filtra por estado), así que el aviso de 404 sale solo en los que están en revisión; los sin ubicar llevan su propio aviso.
- El listado se pide por sector y el rango se filtra en el front; no se envían `desde`/`hasta`.
- Si la sesión vence mientras se genera un .zip, la generación se corta.
- El vencimiento se compara con el reloj del equipo: con el reloj muy adelantado la sesión se cierra antes.

## Resumen
- Hecho: login, sesión en `sessionStorage`, listado de administración y tipos 0.11.0 (`src/modulos/placas/`, `src/api/clienteAdmin.ts`).
- Evidencia: `npm test` (1639 pasan, 2 omitidos), `lint`, `tipos`, `formato:verificar`, `verificar:colores` y `build` en verde.
- Probado en Edge contra el back del PR #101 (dd3b3e5): login 401/403/200, listado, rango, avisos, PNG y .zip con su QR, 404 en revisión, cierre, vencimiento (reloj simulado) y 401.
- Corregido: la lista marcaba sola el primer árbol y no se podía elegir (venía del PR #54).
- Hice fuera de lo pedido: botón «Cerrar sesión», confirmación de la sesión guardada con `GET /admin/sesion` y mocks de administración.
- Consumo: 2 pasadas; tokens sin medir.
- Zapatito roto · FE-admin-placas-login · Tenna
