// Los logos institucionales como pirámide: una fila por nivel (subtítulo y logos), cada una más angosta que la
// anterior, de mayor a menor jerarquía. Lo usan la
// página Colaboradores y la franja del final de Inicio: los datos salen de `config/colaboradores.ts` (o de
// props, para probar otro orden). Un nivel sin instituciones no sale.
import '../estilos.css'
import {
  INSTITUCIONES,
  NIVELES_INSTITUCIONALES,
  type Institucion,
  type NivelInstitucional as Nivel,
} from '@/config/colaboradores'
import { NivelInstitucional } from './NivelInstitucional'

interface PropsLogosInstitucionales {
  niveles?: readonly Nivel[]
  instituciones?: readonly Institucion[]
  // Nivel de los subtítulos: 3 bajo el h2 de la página o de la franja
  className?: string
}

export function LogosInstitucionales({
  niveles = NIVELES_INSTITUCIONALES,
  instituciones = INSTITUCIONES,
  className,
}: PropsLogosInstitucionales) {
  return (
    <div className={className ?? 'colaboradores__niveles'}>
      {niveles
        .map((nivel) => ({
          nivel,
          delNivel: instituciones.filter((institucion) => institucion.nivel === nivel.id),
        }))
        .filter(({ delNivel }) => delNivel.length > 0)
        .map(({ nivel, delNivel }, indice) => (
          <NivelInstitucional
            key={nivel.id}
            nivel={nivel}
            instituciones={delNivel}
            posicion={indice + 1}
          />
        ))}
    </div>
  )
}
