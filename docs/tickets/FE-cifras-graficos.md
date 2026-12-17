# FE-cifras-graficos — Cifras: estado «en revisión» y distribución de alturas

**Estado:** EN REVISIÓN
**Presupuesto:** S
**Rama:** `ticket/FE-cifras-graficos`
**Canario:** sin palabra asignada al despachar
**Issue:** #51

## Objetivo
Hacer más útil la sección Cifras con datos que la API ya entrega, sin endpoints nuevos ni gráficos repetidos.

## Archivos permitidos
- `src/modulos/cifras/**`
- `src/config/tablero.ts`
- `src/styles/tokens.css`, `src/styles/contraste.test.ts`
- `docs/ARQUITECTURA.md`, `docs/ESTADO.md`, este ticket

## Criterios de aceptación
1. La dona muestra vivos, muertos y en revisión (`/conteos`), con porcentajes que suman 100.
2. Gráfico de distribución de alturas con los árboles de la lista; avisa los que no tienen medida.
3. Tabla y texto alternativo, trama además de color, temas claro y oscuro, sin desborde a 360 px.

## Resumen
- La dona suma «en revisión» con trama de puntos y avisa que no entra en el total del resumen (`BloqueProporcion.tsx`).
- Nuevo gráfico «Distribución de alturas», con cortes en `LIMITES_TRAMOS_ALTURA_M` (`config/tablero.ts`).
- Árboles por sector y Top 10 de especies ya existían: no se duplicaron.
- `npm test` 1596 pasan y 2 omitidos; `lint`, `tipos`, `formato:verificar`, `verificar:colores` y `build` en verde.
- Revisado con la API local a 360 y 1280 px en los dos temas.
- Hice fuera de lo pedido: `LeyendaVivosMuertos` pasó a llamarse `LeyendaEstados`.
- Zapatito roto · FE-cifras-graficos · (sin palabra asignada)
