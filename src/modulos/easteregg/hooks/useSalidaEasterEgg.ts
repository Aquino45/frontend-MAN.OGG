// La salida del easter egg: cuando se pide cerrar (a los 10 s o con Escape) no desaparece en seco; empieza una transición
// (ventana que se rompe, o un fundido corto con «reducir movimiento») y al terminarla se llama a `alTerminar`.
// Si la capa deja de estar activa (navegar, desmontar), la salida se descarta y el temporizador se limpia.
import { useCallback, useEffect, useRef, useState } from 'react'
import { usePideMenosMovimiento } from '@/compartido/usePideMenosMovimiento'
import { FUNDIDO_REDUCIDO_MS, IMPACTO_CENTRO, ROTURA_TOTAL_MS } from '@/config/transicionEasterEgg'
import type { Punto } from '../lib/rotura'

export interface SalidaEasterEgg {
  tipo: 'rotura' | 'fundido'
  // Dónde se rompe: % de la ventana (el centro, o donde estaba el cursor)
  impacto: Punto
}

export function useSalidaEasterEgg(activo: boolean, alTerminar: () => void) {
  const quieto = usePideMenosMovimiento()
  const ultimoPunto = useRef<Punto>([...IMPACTO_CENTRO])
  const [salida, setSalida] = useState<SalidaEasterEgg | null>(null)
  // Al dejar de estar activa (navegar, cerrar) se descarta sin más
  if (!activo && salida) setSalida(null)

  // El cursor marca dónde se rompe; sin cursor, el centro
  useEffect(() => {
    if (!activo) return
    ultimoPunto.current = [...IMPACTO_CENTRO]
    const alMover = (evento: PointerEvent) => {
      ultimoPunto.current = [
        (evento.clientX / window.innerWidth) * 100,
        (evento.clientY / window.innerHeight) * 100,
      ]
    }
    window.addEventListener('pointermove', alMover)
    return () => window.removeEventListener('pointermove', alMover)
  }, [activo])

  // Pedir la salida dos veces no la reinicia ni la alarga
  const iniciar = useCallback(() => {
    const impacto = ultimoPunto.current
    setSalida((anterior) => anterior ?? { tipo: quieto ? 'fundido' : 'rotura', impacto })
  }, [quieto])

  const tipo = salida?.tipo
  useEffect(() => {
    if (!tipo) return
    const temporizador = setTimeout(
      alTerminar,
      tipo === 'fundido' ? FUNDIDO_REDUCIDO_MS : ROTURA_TOTAL_MS,
    )
    return () => clearTimeout(temporizador)
  }, [tipo, alTerminar])

  return { salida, iniciar }
}
