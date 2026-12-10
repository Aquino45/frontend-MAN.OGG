// Los íconos de las tres tarjetas: dibujos simples de línea que toman el color del tema. Adorno.
const TRAZOS = {
  arboles:
    'M12 3a6 6 0 0 1 3.5 10.9A4 4 0 0 1 12 17a4 4 0 0 1-3.5-3.1A6 6 0 0 1 12 3Zm0 9v9m-4 0h8',
  especies: 'M5 19C5 9 11 4 20 4c0 10-6 15-15 15Zm0 0 8-8',
  sectores: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15',
} as const

export type NombreIcono = keyof typeof TRAZOS

export function IconoCifra({ nombre }: { nombre: NombreIcono }) {
  return (
    <svg className="cifras-icono" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={TRAZOS[nombre]} />
    </svg>
  )
}
