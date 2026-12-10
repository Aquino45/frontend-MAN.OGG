// Bloque invertido con el CO₂ almacenado total de la especie. Suma solo los árboles con dato; los que no lo
// tienen se cuentan aparte. No distingue si el valor viene marcado como simulado.
import { SinDato } from '@/compartido/SinDato'
import { MEDIDAS, TEXTOS_CARTILLA } from '@/config/constantes'
import { formatearNumero } from '@/lib/formatear'
import type { Co2DeEspecie } from '@/compartido/estadisticasEspecie'
import { textoSinCo2 } from '../lib/textosCartilla'

export function Co2Especie({ co2 }: { co2: Co2DeEspecie }) {
  const total = formatearNumero(co2.totalKg, 'co2AlmacenadoKg')
  return (
    <section className="bloque-co2" aria-label={TEXTOS_CARTILLA.co2Almacenado}>
      <div className="bloque-co2__columna">
        <h3 className="bloque-co2__etiqueta">{TEXTOS_CARTILLA.co2Almacenado}</h3>
        <span className="bloque-co2__principal">
          {total === null ? (
            <SinDato />
          ) : (
            <>
              {total} <span className="bloque-co2__unidad">{MEDIDAS.co2AlmacenadoKg.unidad}</span>
            </>
          )}
        </span>
      </div>
      <div className="bloque-co2__columna bloque-co2__columna--derecha">
        {co2.sinDato > 0 && <p className="bloque-co2__nota">{textoSinCo2(co2.sinDato)}</p>}
      </div>
    </section>
  )
}
