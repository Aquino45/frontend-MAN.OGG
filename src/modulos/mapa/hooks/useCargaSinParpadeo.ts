// Carga sin parpadeo: decide cuándo mostrar el esqueleto. Si lo que se espera llega enseguida, el
// esqueleto no aparece; si aparece, dura un mínimo y se va con un fundido corto (los tiempos están
// en MAPA_CARGA). Con «reducir movimiento» no hay fundido.
import { useEffect, useRef, useState } from 'react'
import { usePideMenosMovimiento } from '@/compartido/usePideMenosMovimiento'
import { MAPA_CARGA } from '@/config/constantes'

// espera: todavía no se muestra nada · esqueleto: se ve el esqueleto · saliendo: el contenido ya
// está debajo y el esqueleto se funde · contenido: solo el contenido
export type FaseDeCarga = 'espera' | 'esqueleto' | 'saliendo' | 'contenido'

// Lo que cambia sin esperar a ningún reloj: una carga que termina antes de mostrarse, o una nueva
function ajustarAlInstante(fase: FaseDeCarga, cargando: boolean): FaseDeCarga {
  if (!cargando) return fase === 'espera' ? 'contenido' : fase
  if (fase === 'contenido') return 'espera'
  return fase === 'saliendo' ? 'esqueleto' : fase
}

export function useCargaSinParpadeo(cargando: boolean): FaseDeCarga {
  const pideMenosMovimiento = usePideMenosMovimiento()
  const [faseGuardada, setFaseGuardada] = useState<FaseDeCarga>(cargando ? 'espera' : 'contenido')
  const fase = ajustarAlInstante(faseGuardada, cargando)
  if (fase !== faseGuardada) setFaseGuardada(fase)
  const mostradoEnMs = useRef(0)
  const faseAnterior = useRef(fase)

  useEffect(() => {
    // Si otra carga empezó mientras se iba, el esqueleto vuelve y su mínimo se cuenta de nuevo
    if (fase === 'esqueleto' && faseAnterior.current === 'saliendo') {
      mostradoEnMs.current = Date.now()
    }
    faseAnterior.current = fase
    // Cada reloj solo hace avanzar la fase para la que se puso: si vence tarde, cuando la carga ya
    // siguió su camino (React limpia el efecto un instante después de dibujar), no pisa nada
    const pasar = (desde: FaseDeCarga, hacia: FaseDeCarga) =>
      setFaseGuardada((actual) => (actual === desde ? hacia : actual))
    let plazoMs: number
    let alVencer: () => void
    if (fase === 'espera') {
      plazoMs = MAPA_CARGA.esperaMs
      alVencer = () => {
        mostradoEnMs.current = Date.now()
        pasar('espera', 'esqueleto')
      }
    } else if (fase === 'esqueleto' && !cargando) {
      plazoMs = Math.max(0, MAPA_CARGA.minimoMs - (Date.now() - mostradoEnMs.current))
      alVencer = () => pasar('esqueleto', pideMenosMovimiento ? 'contenido' : 'saliendo')
    } else if (fase === 'saliendo') {
      plazoMs = MAPA_CARGA.fundidoMs
      alVencer = () => pasar('saliendo', 'contenido')
    } else {
      return
    }
    const temporizador = setTimeout(alVencer, plazoMs)
    return () => clearTimeout(temporizador)
  }, [fase, cargando, pideMenosMovimiento])

  return fase
}
