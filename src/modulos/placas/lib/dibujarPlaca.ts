// Dibujo de la placa sobre un lienzo de 980×1480: imagen base, código, nombre y QR.
import {
  PLACA_CODIGO,
  PLACA_LIENZO,
  PLACA_NOMBRE,
  PLACA_QR,
  PLACA_RECORTE,
  PLACA_RECUADRO_QR,
  PLACA_TAMANO_MINIMO,
} from '@/config/placas'

export interface PiezasDePlaca {
  base: CanvasImageSource
  qr: CanvasImageSource | null
  codigo: string
  nombre: string
  tinta: string
  fondoQr: string
}

type Renglon = typeof PLACA_CODIGO | typeof PLACA_NOMBRE

function escribir(lienzo: CanvasRenderingContext2D, texto: string, renglon: Renglon) {
  let tamano: number = renglon.tamano
  const fuente = () => renglon.fuente.replace('SIZE', String(tamano))
  lienzo.font = fuente()
  while (lienzo.measureText(texto).width > renglon.anchoMaximo && tamano > PLACA_TAMANO_MINIMO) {
    tamano -= 1
    lienzo.font = fuente()
  }
  lienzo.fillText(texto, renglon.x, renglon.y)
}

export function dibujarPlaca(lienzo: CanvasRenderingContext2D, piezas: PiezasDePlaca) {
  const { ancho, alto, radio } = PLACA_LIENZO
  const { x, y } = PLACA_RECORTE
  lienzo.clearRect(0, 0, ancho, alto)
  lienzo.save()
  lienzo.beginPath()
  lienzo.roundRect(0, 0, ancho, alto, radio)
  lienzo.clip()
  lienzo.drawImage(piezas.base, x, y, ancho, alto, 0, 0, ancho, alto)
  lienzo.translate(-x, -y)

  lienzo.textAlign = 'center'
  lienzo.textBaseline = 'middle'
  lienzo.fillStyle = piezas.tinta
  escribir(lienzo, piezas.codigo, PLACA_CODIGO)
  escribir(lienzo, piezas.nombre, PLACA_NOMBRE)

  const recuadro = PLACA_RECUADRO_QR
  lienzo.fillStyle = piezas.fondoQr
  lienzo.beginPath()
  lienzo.roundRect(recuadro.x, recuadro.y, recuadro.ancho, recuadro.alto, recuadro.radio)
  lienzo.fill()
  if (piezas.qr) {
    const { centroX, centroY, lado } = PLACA_QR
    lienzo.imageSmoothingEnabled = false
    lienzo.drawImage(piezas.qr, centroX - lado / 2, centroY - lado / 2, lado, lado)
    lienzo.imageSmoothingEnabled = true
  }
  lienzo.restore()
}
