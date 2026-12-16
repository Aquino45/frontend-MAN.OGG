import { Suspense, useEffect, useState, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router'
import {
  RUTA_ARBOLES_ANTERIOR,
  RUTAS,
  TEXTO_CARGANDO_PAGINA,
  TEXTOS_MAPA,
} from '@/config/constantes'
import { EstadoCarga } from '@/compartido/EstadoCarga'
import { LimiteDeError } from '@/compartido/LimiteDeError'
import { ProveedorTransicionDePagina } from '@/compartido/ProveedorTransicionDePagina'
import { Cabecera, Pie, VistaNoEncontrada } from '@/modulos/armazon'
import { precargarVistaCifras, VistaCifras } from '@/modulos/cifras'
import { VistaColaboradores } from '@/modulos/colaboradores'
import { ProveedorEntradaAlterna, VistaEntrada } from '@/modulos/entrada'
import { precargarVistaExplorar, RedireccionAEspecies, VistaExplorar } from '@/modulos/explorar'
import { VistaInicio } from '@/modulos/inicio'
import {
  precargarVistaMapa,
  PROPORCION_MAPA,
  tieneSeleccion,
  VistaFichaArbol,
  VistaMapa,
} from '@/modulos/mapa'
import { VistaPlacas } from '@/modulos/placas'

interface PropsApp {
  // Fuente de azar del sorteo de la entrada; se inyecta en los tests.
  aleatorioEntrada?: () => number
}

// En Inicio, un enlace viejo con sector o árbol en la consulta pasa al mapa con la misma consulta.
function RutaInicio() {
  const { search } = useLocation()
  if (tieneSeleccion(search)) {
    return <Navigate replace to={{ pathname: RUTAS.mapa, search }} />
  }
  return <VistaInicio />
}

// Mientras llega el código del mapa se ve ya el bloque con su proporción, el mismo de su carga
function RutaMapa() {
  return (
    <>
      <h1 className="solo-lectores">{TEXTOS_MAPA.tituloRegion}</h1>
      <Suspense
        fallback={
          <section className="vista-mapa">
            <EstadoCarga
              etiqueta={TEXTO_CARGANDO_PAGINA}
              forma="bloque"
              proporcion={PROPORCION_MAPA}
            />
          </section>
        }
      >
        <VistaMapa />
      </Suspense>
    </>
  )
}

// Cuando el navegador queda libre, trae el código de las demás páginas: al navegar ya está.
function usePrecargaDePaginas() {
  useEffect(() => {
    const precargar = () => {
      void Promise.resolve(precargarVistaMapa()).catch(() => {})
      void Promise.resolve(precargarVistaExplorar()).catch(() => {})
      void Promise.resolve(precargarVistaCifras()).catch(() => {})
    }
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(precargar)
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(precargar, 0)
    return () => window.clearTimeout(id)
  }, [])
}

// Un límite de error por ruta (con su clave, así al cambiar de página se empieza de cero)
const conLimite = (ruta: string, vista: ReactNode) => (
  <LimiteDeError key={ruta}>{vista}</LimiteDeError>
)

function Armazon({ aleatorioEntrada }: PropsApp) {
  const ubicacion = useLocation()
  usePrecargaDePaginas()
  // La entrada animada sale solo si la página se abre en Inicio; no cambia al navegar después.
  const [entraPorInicio] = useState(
    () => ubicacion.pathname === RUTAS.inicio && !tieneSeleccion(ubicacion.search),
  )

  const pagina: ReactNode = (
    <div className="app">
      <Cabecera />
      <main>
        <Suspense fallback={<EstadoCarga etiqueta={TEXTO_CARGANDO_PAGINA} />}>
          <Routes>
            <Route path={RUTAS.inicio} element={conLimite('inicio', <RutaInicio />)} />
            <Route path={RUTAS.mapa} element={conLimite('mapa', <RutaMapa />)} />
            <Route path={RUTAS.especies} element={conLimite('especies', <VistaExplorar />)} />
            <Route path={RUTA_ARBOLES_ANTERIOR} element={<RedireccionAEspecies />} />
            <Route path={RUTAS.cifras} element={conLimite('cifras', <VistaCifras />)} />
            <Route
              path={RUTAS.colaboradores}
              element={conLimite('colaboradores', <VistaColaboradores />)}
            />
            <Route path={RUTAS.ficha} element={conLimite('ficha', <VistaFichaArbol />)} />
            {VistaPlacas && (
              <Route path={RUTAS.placas} element={conLimite('placas', <VistaPlacas />)} />
            )}
            <Route path="*" element={<VistaNoEncontrada />} />
          </Routes>
        </Suspense>
      </main>
      <Pie />
    </div>
  )

  // La variante alterna también puede salir al cambiar de sección, con el mismo azar inyectable
  return (
    <ProveedorEntradaAlterna aleatorio={aleatorioEntrada}>
      {entraPorInicio ? <VistaEntrada aleatorio={aleatorioEntrada}>{pagina}</VistaEntrada> : pagina}
    </ProveedorEntradaAlterna>
  )
}

export default function App({ aleatorioEntrada }: PropsApp) {
  return (
    <BrowserRouter>
      {/* El último recurso: si falla algo fuera de las vistas (cabecera, pie), tampoco queda en blanco */}
      <LimiteDeError>
        <ProveedorTransicionDePagina>
          <Armazon aleatorioEntrada={aleatorioEntrada} />
        </ProveedorTransicionDePagina>
      </LimiteDeError>
    </BrowserRouter>
  )
}
