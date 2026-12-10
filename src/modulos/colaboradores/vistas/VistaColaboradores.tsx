// Página «Colaboradores»: introducción, colaboradores institucionales por niveles (`LogosInstitucionales`), equipo y pie. Todo sale
// de `config/colaboradores.ts`; los datos pueden pasarse por props (para probar otro orden o más gente).
import '../estilos.css'
import {
  GRUPOS_DEL_EQUIPO,
  INSTITUCIONES,
  NIVELES_INSTITUCIONALES,
  type GrupoDelEquipo as Grupo,
  type Institucion,
  type NivelInstitucional as Nivel,
} from '@/config/colaboradores'
import { TEXTOS_COLABORADORES } from '@/config/constantes'
import { GrupoDelEquipo } from '../componentes/GrupoDelEquipo'
import { LogosInstitucionales } from '../componentes/LogosInstitucionales'

interface PropsVistaColaboradores {
  niveles?: readonly Nivel[]
  instituciones?: readonly Institucion[]
  grupos?: readonly Grupo[]
}

export function VistaColaboradores({
  niveles = NIVELES_INSTITUCIONALES,
  instituciones = INSTITUCIONES,
  grupos = GRUPOS_DEL_EQUIPO,
}: PropsVistaColaboradores) {
  return (
    <section className="colaboradores">
      <h1 className="colaboradores__titulo">{TEXTOS_COLABORADORES.titulo}</h1>
      <p className="colaboradores__introduccion">{TEXTOS_COLABORADORES.introduccion}</p>

      <div className="colaboradores__seccion">
        <h2 className="colaboradores__encabezado">{TEXTOS_COLABORADORES.institucionales}</h2>
        <LogosInstitucionales niveles={niveles} instituciones={instituciones} />
      </div>

      <div className="colaboradores__seccion">
        <h2 className="colaboradores__encabezado">{TEXTOS_COLABORADORES.equipo}</h2>
        {grupos.map((grupo) => (
          <GrupoDelEquipo key={grupo.id} grupo={grupo} />
        ))}
      </div>

      <p className="colaboradores__pie">{TEXTOS_COLABORADORES.pie}</p>
    </section>
  )
}
