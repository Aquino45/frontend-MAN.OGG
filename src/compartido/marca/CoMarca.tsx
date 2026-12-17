// Co-marca completa: el logo de la UPeU (con su área de resguardo) y el del producto, en el mismo orden que la cabecera.
// Va en el pie y en Inicio. La regla del resguardo (la mitad del alto del logo por cada lado) es
// provisional: no se verificó con el manual de marca de la UPeU.
import './marca.estilos.css'
import { LogoNuestro } from './LogoMarca'
import { LogoUpeu } from './LogoUpeu'

export function CoMarca() {
  return (
    <div className="co-marca">
      <span className="co-marca__resguardo">
        <LogoUpeu />
      </span>
      <span className="co-marca__separador" aria-hidden="true" />
      <LogoNuestro />
    </div>
  )
}
