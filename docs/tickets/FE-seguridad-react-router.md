# FE-seguridad-react-router — Actualizar react-router por una vulnerabilidad alta

**Estado:** EN REVISIÓN
**Presupuesto:** S
**Pasadas máx.:** 2
**Herramienta:** Claude Code (Risc117)
**Agente:** orquestador
**Rama:** `ticket/FE-seguridad-react-router`
**Canario:** sin palabra asignada al despachar
**Issue:** #57

## Objetivo
`npm audit` marca react-router 8.4.0 como vulnerabilidad alta (GHSA-2rq8-3rm6-2w8f y GHSA-qhgm-jj2j-75wj, anterior a los últimos PR). Las dos se corrigen desde 8.5.1.

## Archivos permitidos
- `package.json`
- `package-lock.json`
- `docs/tickets/FE-seguridad-react-router.md`

## Criterios de aceptación
1. `npm audit` ya no marca `react-router`.
2. `npm run lint`, `formato:verificar`, `tipos`, `verificar:colores`, `test` y `build` en verde.
3. No cambia ninguna otra dependencia.

## Resumen
- `react-router` 8.4.0 → 8.5.4 (versión exacta). `npm audit` ya no lo marca; lint, formato, tipos, colores y build en verde; tests: 1587 pasan y 2 omitidos.
- 8.5.4 y no 8.5.5: esta se publicó el mismo día (16/12/2026).
- Cambios 8.5.0–8.5.4: las view transitions quedan obsoletas y se limitan las rutas opcionales; `src/` no usa ninguna de las dos, así que no hubo que tocar código.
- Siguen 14 avisos en otros paquetes (2 críticos: `vite`, `cross-spawn`; 2 altos: `undici`, `zod`), fuera de este ticket.
- Hice fuera de lo pedido: nada.
- Consumo: 1 pasada; tokens sin medir.
- Zapatito roto · FE-seguridad-react-router · (sin palabra asignada)
