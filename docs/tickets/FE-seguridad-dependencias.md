# FE-seguridad-dependencias — Corregir los avisos de `npm audit`

**Estado:** EN REVISIÓN
**Presupuesto:** S
**Pasadas máx.:** 2
**Herramienta:** Claude Code (Risc117)
**Agente:** orquestador
**Rama:** `ticket/FE-seguridad-dependencias`
**Canario:** sin palabra asignada al despachar
**Issue:** #59

## Objetivo
`npm audit` marca en `main` 15 avisos (2 críticos: `vite` y `cross-spawn`; 3 altos: `undici`, `zod` y `react-router`; 10 moderados). Corregirlos sin `npm audit fix --force`. `react-router` va en su propio ticket (#57, PR #58).

## Archivos permitidos
- `package.json`
- `package-lock.json`
- `docs/tickets/FE-seguridad-dependencias.md`

## Criterios de aceptación
1. `npm audit` solo marca, como mucho, `react-router` (pendiente del PR #58).
2. `npm run lint`, `formato:verificar`, `tipos`, `verificar:colores`, `test` y `build` en verde.

## Resumen
- `npm audit fix`: `cross-spawn` 7.1.2, `undici` 8.14.1, `zod` 4.6.7, `semver` 6.3.2/7.8.6 y `@eslint/config-array` 0.23.7 (solo lockfile).
- A mano, versión exacta: `vite` 8.3.4 → 8.4.4, `eslint` 10.12.0 → 10.15.0 y `typescript-eslint` 8.71.1 → 8.73.0 (`minimatch`).
- `npm audit`: queda 1 alto, `react-router` 8.4.0, que corrige el PR #58.
- `npm ci` limpio; lint, formato, tipos, colores y build en verde; tests: 1587 pasan y 2 omitidos. El servidor de desarrollo responde 200 en `/`, `/mapa` y `src/main.tsx`.
- `vite` 8.4 quita `optimizeDeps.rollupOptions` y deja obsoleto `--configLoader=runner`; `vite.config.ts` no usa ninguno.
- Hice fuera de lo pedido: nada en el repo. El primer `npm ci` chocó con servidores de desarrollo abiertos y dañó el `node_modules` local; se reparó con `npm install` y el ticket se hizo en un worktree.
- Consumo: 1 pasada; tokens sin medir.
- Zapatito roto · FE-seguridad-dependencias · (sin palabra asignada)
