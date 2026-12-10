# Licencias de terceros

Las fuentes se autohospedan con paquetes `@fontsource/*` (versiones exactas en `package.json`): no se piden a ningún CDN. Los tres paquetes distribuyen fuentes con la **SIL Open Font License 1.1 (OFL-1.1)**, que permite usarlas, incrustarlas y redistribuirlas con el sitio; el texto de la licencia viene en el `LICENSE` de cada paquete (`node_modules/@fontsource/<paquete>/LICENSE`).

| Fuente | Paquete | Dónde se usa | Licencia |
|---|---|---|---|
| Bricolage Grotesque | `@fontsource/bricolage-grotesque` | Títulos y rótulos de todo el sitio | SIL OFL 1.1 |
| Silkscreen | `@fontsource/silkscreen` | Solo la entrada (pixel) | SIL OFL 1.1 |
| Cormorant Garamond | `@fontsource/cormorant-garamond` | Solo el versículo del easter egg | SIL OFL 1.1 |

## Cormorant Garamond (FE-051)
- Copyright 2015 The Cormorant Project Authors (<https://github.com/CatharsisFonts/Cormorant>).
- Licencia: SIL Open Font License, Version 1.1 (<https://openfontlicense.org>).
- Se cargan solo dos archivos WOFF2 del subconjunto latino (tildes y ñ incluidas): `latin-500-italic` (versículo) y `latin-600` (cita), con `font-display: swap`. Solo los importa `PantallaArbolPixelado`; el navegador los descarga cuando el easter egg los usa por primera vez.
- No se modifica la fuente.

## Texto bíblico
El versículo de Josué 1:9 se muestra en la versión Reina-Valera 1960, que eligió el equipo del proyecto. Su uso y sus derechos son responsabilidad del equipo; si se prefiere una traducción de dominio público, se cambia en `EASTER_EGG_VERSICULO` (`src/config/easteregg.ts`).
