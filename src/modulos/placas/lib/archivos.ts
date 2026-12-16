// Nombres de archivo, el .zip con un PNG por árbol y la descarga.
import JSZip from 'jszip'
import { ESPERA_LIBERAR_DESCARGA_MS, PREFIJO_ARCHIVO_PLACA } from '@/config/placas'
import type { DatosDePlaca } from './rango'

export function nombreDeArchivo(codigo: string): string {
  const seguro = codigo.trim().replace(/[^a-zA-Z0-9_-]/g, '-')
  return `${PREFIJO_ARCHIVO_PLACA}${seguro || 'UPeU'}.png`
}

interface OpcionesZip {
  pintar: (placa: DatosDePlaca) => Promise<Blob>
  alProgresar: (hechas: number) => void
  signal?: AbortSignal
}

// Una placa tras otra, para no tener cientos de lienzos a la vez. El PNG ya viene comprimido.
export async function zipDePlacas(
  placas: readonly DatosDePlaca[],
  { pintar, alProgresar, signal }: OpcionesZip,
): Promise<Blob> {
  const zip = new JSZip()
  for (const [indice, placa] of placas.entries()) {
    signal?.throwIfAborted()
    zip.file(nombreDeArchivo(placa.codigo), await pintar(placa))
    alProgresar(indice + 1)
  }
  signal?.throwIfAborted()
  return zip.generateAsync({ type: 'blob', compression: 'STORE' })
}

export function descargar(contenido: Blob, nombre: string) {
  const url = URL.createObjectURL(contenido)
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = nombre
  enlace.click()
  setTimeout(() => URL.revokeObjectURL(url), ESPERA_LIBERAR_DESCARGA_MS)
}
