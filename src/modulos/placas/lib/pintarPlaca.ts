// Arma el QR de un código y pinta su placa en el lienzo que se le pase; o la devuelve como PNG.
import QRCode from 'qrcode'
import {
  OPCIONES_QR,
  PLACA_LIENZO,
  PLACA_QR,
  TOKEN_PLACA_FONDO_QR,
  TOKEN_PLACA_TINTA,
} from '@/config/placas'
import { dibujarPlaca } from './dibujarPlaca'
import type { DatosDePlaca } from './rango'
import { urlDeFicha } from './urlFicha'

export interface RecursosDePlaca {
  base: CanvasImageSource
  urlSitio: string
}

function token(nombre: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(nombre).trim()
}

async function qrDe(texto: string): Promise<HTMLCanvasElement> {
  const lienzo = document.createElement('canvas')
  await QRCode.toCanvas(lienzo, texto, { ...OPCIONES_QR, width: PLACA_QR.lado })
  return lienzo
}

// `sigueVigente` evita que un QR que tardó más pinte encima de una placa más nueva.
export async function pintarPlaca(
  destino: HTMLCanvasElement,
  datos: DatosDePlaca,
  recursos: RecursosDePlaca,
  sigueVigente: () => boolean = () => true,
): Promise<void> {
  const codigo = datos.codigo.trim()
  const qr = codigo === '' ? null : await qrDe(urlDeFicha(recursos.urlSitio, codigo))
  if (!sigueVigente()) return
  destino.width = PLACA_LIENZO.ancho
  destino.height = PLACA_LIENZO.alto
  const lienzo = destino.getContext('2d')
  if (!lienzo) throw new Error('El navegador no permite dibujar en un lienzo.')
  dibujarPlaca(lienzo, {
    base: recursos.base,
    qr,
    codigo,
    nombre: datos.nombre.trim(),
    tinta: token(TOKEN_PLACA_TINTA),
    fondoQr: token(TOKEN_PLACA_FONDO_QR),
  })
}

export async function placaPng(datos: DatosDePlaca, recursos: RecursosDePlaca): Promise<Blob> {
  const lienzo = document.createElement('canvas')
  await pintarPlaca(lienzo, datos, recursos)
  return new Promise((resolver, rechazar) => {
    lienzo.toBlob(
      (png) => (png ? resolver(png) : rechazar(new Error('No se pudo crear el PNG.'))),
      'image/png',
    )
  })
}
