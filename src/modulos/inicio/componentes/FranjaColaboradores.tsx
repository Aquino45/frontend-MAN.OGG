// Franja sobria al final de Inicio: título breve, los logos institucionales por niveles (el mismo componente y
// los mismos datos que la página Colaboradores) y un enlace a esa página. No depende de la API.
import { useId } from 'react'
import { Link } from 'react-router'
import { useEnlaceConTransicion } from '@/compartido/useEnlaceConTransicion'
import { RUTAS, TEXTOS_COLABORADORES } from '@/config/constantes'
import { LogosInstitucionales } from '@/modulos/colaboradores'

export function FranjaColaboradores() {
  const idTitulo = useId()
  const conTransicion = useEnlaceConTransicion()
  return (
    <section className="franja-colaboradores" aria-labelledby={idTitulo}>
      <div className="franja-colaboradores__contenido">
        <h2 id={idTitulo} className="franja-colaboradores__titulo">
          {TEXTOS_COLABORADORES.tituloFranja}
        </h2>
        <LogosInstitucionales className="colaboradores__niveles franja-colaboradores__niveles" />
        <Link
          className="boton boton--secundario franja-colaboradores__enlace"
          to={RUTAS.colaboradores}
          onClick={conTransicion}
        >
          {TEXTOS_COLABORADORES.verTodos}
        </Link>
      </div>
    </section>
  )
}
