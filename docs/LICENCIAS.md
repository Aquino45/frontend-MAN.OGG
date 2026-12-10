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

## Música del easter egg: contenido de YouTube (FE-052)
- La música es el video de YouTube `k22qHUma93k` («Forgotten Man theme - Deltarune Chapter 5», canal Minwa): <https://www.youtube.com/watch?v=k22qHUma93k>. No se guarda ningún archivo de audio en el repo: el sitio solo incrusta el reproductor de YouTube. El crédito «Música: <título> · YouTube», con enlace al video, se ve mientras sale el easter egg.
- Se usa el reproductor incrustado con la IFrame Player API sobre el dominio `youtube-nocookie.com` (modo de privacidad ampliada).
- **Privacidad:** el contenido de YouTube (el script `https://www.youtube.com/iframe_api` y el reproductor) se carga solo cuando aparece el easter egg (probabilidad 0,777 % al cambiar de página); nunca al cargar la página ni en el resto del sitio. Al cargarlo, YouTube/Google recibe la petición del navegador (dirección IP y datos técnicos) y aplica su propia política de privacidad y condiciones de servicio (<https://policies.google.com/privacy>). Con «reducir movimiento» tampoco se carga nada hasta que la persona pulsa «Reproducir música».
- Si el video no permite inserción o no carga, el easter egg sigue sin música.
- Los derechos de la canción pertenecen a sus titulares; el equipo del proyecto es responsable de que el video pueda incrustarse.
