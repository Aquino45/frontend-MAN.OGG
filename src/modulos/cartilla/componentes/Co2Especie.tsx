// Bloque invertido con el CO₂ almacenado total de la especie. Suma solo los árboles con dato; los que no lo
// tienen se cuentan aparte, y los valores simulados se marcan como «Simulado».
import { SinDato } from '@/compartido/SinDato'
import { MEDIDAS, TEXTOS_CARTILLA } from '@/config/constantes'
import { formatearNumero } from '@/lib/formatear'
import type { Co2DeEspecie } from '@/compartido/estadisticasEspecie'
import { textoSimulados, textoSinCo2 } from '../lib/textosCartilla'

// Etiqueta «Simulado»: lo visible es la palabra corta; el lector de pantalla lee la frase completa
function EtiquetaSimulado() {
  return (
    <span className="bloque-co2__simulado">
      <span aria-hidden="true">{TEXTOS_CARTILLA.co2Simulado}</span>
      <span className="solo-lectores">{TEXTOS_CARTILLA.co2SimuladoAccesible}</span>
    </span>
  )
}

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
        {co2.simulados > 0 && <EtiquetaSimulado />}
      </div>
      <div className="bloque-co2__columna bloque-co2__columna--derecha">
        {co2.simulados > 0 && <p className="bloque-co2__nota">{textoSimulados(co2.simulados)}</p>}
        {co2.sinDato > 0 && <p className="bloque-co2__nota">{textoSinCo2(co2.sinDato)}</p>}
      </div>
    </section>
  )
}
