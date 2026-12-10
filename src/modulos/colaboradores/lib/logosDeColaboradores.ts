// Los logos de los colaboradores: cada `logo` de los datos es el nombre base de dos archivos de
// `src/assets/colaboradores/` (`<logo>-claro.webp` y `<logo>-oscuro.webp`). Agregar un logo es soltar sus
// dos archivos y una fila en `config/colaboradores.ts`.
const ARCHIVOS = import.meta.glob('../../../assets/colaboradores/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

export interface LogosDeColaborador {
  claro: string
  oscuro: string
}

const urlDe = (nombreDeArchivo: string): string | null =>
  Object.entries(ARCHIVOS).find(([ruta]) => ruta.endsWith(`/${nombreDeArchivo}`))?.[1] ?? null

export function logosDe(logo: string): LogosDeColaborador | null {
  const claro = urlDe(`${logo}-claro.webp`)
  const oscuro = urlDe(`${logo}-oscuro.webp`)
  return claro !== null && oscuro !== null ? { claro, oscuro } : null
}
