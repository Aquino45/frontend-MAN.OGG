// El resumen: tres tarjetas con el total de árboles («N árboles (N muertos)» y los en revisión, de
// /conteos), de especies y de sectores. El número cuenta desde 0 al verse.
import { useId } from 'react'
import { totalDeArboles, type Conteo } from '@/compartido/conteos'
import { ConteoAnimado } from '@/compartido/ConteoAnimado'
import { LineasDeConteo } from '@/compartido/LineasDeConteo'
import { useVisibleUnaVez } from '@/compartido/useVisibleUnaVez'
import { DURACION_CONTEO_CIFRAS_MS, TEXTOS_BLOQUES_CIFRAS } from '@/config/tablero'
import { IconoCifra } from './IconoCifra'

interface PropsResumenCifras {
  // Los conteos de todo el campus: el total de árboles son vivos + muertos
  conteo: Conteo
  especies: number
  sectores: number
}

export function ResumenCifras({ conteo, especies, sectores }: PropsResumenCifras) {
  const idTitulo = useId()
  const [anclar, visible] = useVisibleUnaVez<HTMLElement>()
  const textos = TEXTOS_BLOQUES_CIFRAS.resumen
  const datos = [
    ['arboles', totalDeArboles(conteo)],
    ['especies', especies],
    ['sectores', sectores],
  ] as const
  return (
    <section
      ref={anclar}
      className="cifras-resumen cifras-entra"
      data-visible={visible}
      aria-labelledby={idTitulo}
    >
      <h2 id={idTitulo} className="cifras-seccion__titulo">
        {textos.titulo}
      </h2>
      <div className="cifras-resumen__lista">
        {datos.map(([nombre, valor]) => (
          <div
            key={nombre}
            className="cifras-resumen__dato"
            role="group"
            aria-label={textos[nombre]}
          >
            <IconoCifra nombre={nombre} />
            <span className="cifras-resumen__valor">
              <ConteoAnimado valor={valor} duracionMs={DURACION_CONTEO_CIFRAS_MS} />
            </span>
            <span className="cifras-resumen__etiqueta">{textos[nombre]}</span>
            {nombre === 'arboles' && <LineasDeConteo conteo={conteo} />}
          </div>
        ))}
      </div>
    </section>
  )
}
