// Pantalla principal: el mapa de sectores y, al entrar en uno, su panel con la lista de árboles
// o la cartilla del árbol abierto. El sector y el árbol abiertos viven en la URL. Mientras llegan
// los sectores, y mientras carga el mapa de calles o el satelital, se ve el esqueleto del mapa.
import '../estilos.css'
import '../hoja.estilos.css'
import '../especie.estilos.css'
import '../satelite.estilos.css'
import '../esqueleto.estilos.css'
import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { claveDeEspecie } from '@/compartido/especiesPorZona'
import { useConteosDelCampus } from '@/compartido/useConteosDelCampus'
import { useSectoresDelCampus } from '@/compartido/useSectoresDelCampus'
import { EstadoError } from '@/compartido/EstadoError'
import { VistaCartilla } from '@/modulos/cartilla'
import {
  FRASES_CARGA,
  MAPA_GLIFOS_POR_SECTOR,
  PESOS_FRASES_CARGA,
  PESOS_GLIFOS_ARBOL,
  TEXTOS_MAPA,
  TEXTOS_PANEL,
} from '@/config/constantes'
import { obtenerConfigMapaReal, type ConfigMapaReal } from '@/config/entorno'
import { TEXTOS_SATELITE, VISTAS_MAPA, type VistaMapaTipo } from '@/config/satelite'
import { elegirVariante } from '@/lib/elegirVariante'
import { ControlVistaMapa } from '../componentes/ControlVistaMapa'
import { EsqueletoMapa } from '../componentes/EsqueletoMapa'
import { EsqueletoVistaMapa } from '../componentes/EsqueletoVistaMapa'
import type { FormaGlifo } from '../componentes/GlifoArbol'
import { LeyendaMapa } from '../componentes/LeyendaMapa'
import { sectoresParaLeyenda } from '../lib/leyendaSectores'
import { MapaSectores } from '../componentes/MapaSectores'
import { PanelSector } from '../componentes/PanelSector'
import type { EspecieDelSector } from '../lib/especiesDeSector'
import { useArbolesDeSector } from '../hooks/useArbolesDeSector'
import { useCargaSinParpadeo } from '../hooks/useCargaSinParpadeo'
import { useVistaDelMapa } from '../hooks/useVistaDelMapa'
import { useRetornoDeFoco } from '../hooks/useRetornoDeFoco'
import { useHojaArrastrable } from '../hooks/useHojaArrastrable'
import { useSeleccionEnUrl } from '../hooks/useSeleccionEnUrl'
import { guardarSilueta, leerSiluetaGuardada, siluetaDeSectores } from '../lib/siluetaSectores'

const TECLA_ESCAPE = 'Escape'

// MapLibre pesa: el mapa real se descarga solo cuando alguien activa «Calles» o «Satélite».
const MapaReal = lazy(() => import('../componentes/MapaReal'))

interface PropsVistaMapa {
  // Fuente de azar para las variantes de adorno; se inyecta en los tests.
  aleatorio?: () => number
  // Calles y satélite: sin clave de Esri no hay satélite. Se inyecta en los tests.
  configMapaReal?: ConfigMapaReal
}

export function VistaMapa({
  aleatorio = Math.random,
  configMapaReal: configInyectada,
}: PropsVistaMapa) {
  // Se lee del entorno una sola vez: un objeto nuevo en cada dibujo recrearía el mapa
  const [configMapaReal] = useState(() =>
    configInyectada === undefined ? obtenerConfigMapaReal() : configInyectada,
  )
  // El satélite solo existe con la clave de Esri; las calles siempre
  const vistasDisponibles: readonly VistaMapaTipo[] = configMapaReal.clave
    ? VISTAS_MAPA
    : VISTAS_MAPA.filter((vistaPosible) => vistaPosible !== 'satelite')
  const sectores = useSectoresDelCampus()
  const sectoresListos = sectores.estado === 'listo' ? sectores.sectores : null
  const seleccion = useSeleccionEnUrl()
  const recordarOrigen = useRetornoDeFoco(seleccion.arbolCodigo)
  const [sectorResaltado, setSectorResaltado] = useState<number | null>(null)
  // Código del árbol que se abrió tocándolo (no desde la tarjeta de una especie): solo ahí se ve su código
  const [arbolConcreto, setArbolConcreto] = useState<string | null>(null)
  const [arbolResaltado, setArbolResaltado] = useState<string | null>(null)
  // Especie elegida en el selector del panel, ligada al sector en que se eligió: al cambiar de sector (o
  // cerrarlo) se olvida. Vive aquí y no en la URL.
  const [especieElegida, setEspecieElegida] = useState<{
    sectorId: number
    clave: string
  } | null>(null)
  const [fraseCarga] = useState(() => FRASES_CARGA[elegirVariante(PESOS_FRASES_CARGA, aleatorio())])
  const cantidadSectores = sectoresListos?.length ?? 0
  const formasGlifos = useMemo<FormaGlifo[]>(
    () =>
      Array.from({ length: cantidadSectores * MAPA_GLIFOS_POR_SECTOR }, () =>
        elegirVariante(PESOS_GLIFOS_ARBOL, aleatorio()),
      ),
    [cantidadSectores, aleatorio],
  )

  // Carga sin parpadeo: la de los sectores y la del mapa de calles o satelital (código y teselas)
  const faseSectores = useCargaSinParpadeo(sectores.estado === 'cargando')
  const { vista, estadoMapaReal, satelitePerdido, cambiarVista, alCambiarEstadoMapaReal } =
    useVistaDelMapa(vistasDisponibles, sectoresListos !== null && faseSectores !== 'esqueleto')
  const faseMapaReal = useCargaSinParpadeo(vista !== 'ilustrado' && estadoMapaReal === 'cargando')
  // La silueta del esqueleto sale de los sectores: los que ya llegaron o los de la visita anterior
  const [siluetaRecordada] = useState(() => leerSiluetaGuardada())
  const silueta = useMemo(
    () => (sectoresListos ? siluetaDeSectores(sectoresListos) : null),
    [sectoresListos],
  )
  useEffect(() => {
    if (silueta) guardarSilueta(silueta)
  }, [silueta])

  const sectorAbierto = sectoresListos?.find((sector) => sector.id === seleccion.sectorId)
  const arboles = useArbolesDeSector(sectorAbierto?.id ?? null)
  // Los conteos de /conteos: si fallan, solo el panel lo dice; el mapa y los sectores siguen
  const conteos = useConteosDelCampus()
  // Si el sector abierto cambia o se cierra, la especie elegida se olvida (también al volver al mismo sector)
  if (especieElegida !== null && especieElegida.sectorId !== sectorAbierto?.id) {
    setEspecieElegida(null)
  }
  // Con un árbol abierto se resalta su especie (la de la cartilla), también si se llegó por un enlace;
  // sin árbol abierto, la que se eligió en el selector.
  const arbolAbierto =
    seleccion.arbolCodigo !== null && arboles.estado === 'listo'
      ? arboles.arboles.find((arbol) => arbol.properties.codigo === seleccion.arbolCodigo)
      : undefined
  const claveEspecie =
    (arbolAbierto ? claveDeEspecie(arbolAbierto.properties) : null) ??
    (especieElegida !== null && especieElegida.sectorId === sectorAbierto?.id
      ? especieElegida.clave
      : null)
  const { arbolCodigo, cerrarArbol, cerrarSector } = seleccion
  // Bajar la hoja del celular cierra un nivel, como Esc: con la cartilla abierta vuelve a la lista.
  const { refHoja, propsAsa } = useHojaArrastrable({
    onCerrar: arbolCodigo === null ? cerrarSector : cerrarArbol,
    salePorAbajo: arbolCodigo === null,
  })

  // Esc cierra primero la cartilla y después el sector.
  useEffect(() => {
    const alPulsar = (evento: KeyboardEvent) => {
      if (evento.key !== TECLA_ESCAPE || evento.defaultPrevented) return
      if (arbolCodigo !== null) cerrarArbol()
      else if (sectorAbierto) cerrarSector()
    }
    window.addEventListener('keydown', alPulsar)
    return () => window.removeEventListener('keydown', alPulsar)
  }, [arbolCodigo, sectorAbierto, cerrarArbol, cerrarSector])

  const esqueletoDeLaVista = (fase: 'espera' | 'esqueleto' | 'saliendo') => (
    <EsqueletoVistaMapa
      fase={fase}
      etiqueta={fraseCarga}
      vista={vista}
      vistas={vistasDisponibles}
      silueta={siluetaRecordada}
      conPanel={seleccion.sectorId !== null}
    />
  )

  // Aunque los sectores ya hayan llegado, el esqueleto que apareció cumple su tiempo mínimo
  if (sectores.estado === 'cargando' || faseSectores === 'esqueleto') {
    return (
      <section className="vista-mapa" aria-busy="true">
        {esqueletoDeLaVista(faseSectores === 'esqueleto' ? 'esqueleto' : 'espera')}
      </section>
    )
  }

  // Al irse, el esqueleto se funde encima de lo que ya cargó
  const esqueletoQueSeVa = faseSectores === 'saliendo' ? esqueletoDeLaVista('saliendo') : null

  if (sectores.estado === 'error') {
    return (
      <section className="vista-mapa">
        <EstadoError mensaje={TEXTOS_MAPA.errorSectores} onReintentar={sectores.reintentar} />
        {esqueletoQueSeVa}
      </section>
    )
  }

  // Abrir un árbol deja resaltada su especie, y sigue así al volver a la lista
  const abrirArbol = (codigo: string) => {
    recordarOrigen(codigo)
    setArbolConcreto(codigo)
    const clave =
      arboles.estado === 'listo'
        ? claveDeEspecie(
            arboles.arboles.find((arbol) => arbol.properties.codigo === codigo)?.properties ?? {
              nombre_comun: null,
              nombre_cientifico: null,
            },
          )
        : null
    if (clave !== null && sectorAbierto) setEspecieElegida({ sectorId: sectorAbierto.id, clave })
    seleccion.seleccionarArbol(codigo)
  }

  // Una tarjeta de especie: si ya estaba resaltada se quita y no se abre nada; si no, se resalta y se
  // abre la cartilla con su árbol representativo (su código solo va en la URL).
  const elegirEspecie = (especie: EspecieDelSector) => {
    // Una especie sin árbol publicado no tiene cartilla que abrir
    if (!sectorAbierto || especie.codigoRepresentativo === null) return
    if (especie.clave === claveEspecie) {
      setEspecieElegida(null)
      return
    }
    recordarOrigen(especie.codigoRepresentativo)
    setArbolConcreto(null)
    setEspecieElegida({ sectorId: sectorAbierto.id, clave: especie.clave })
    seleccion.seleccionarArbol(especie.codigoRepresentativo)
  }

  const alSeleccionarSector = (sectorId: number) => {
    if (sectorId !== sectorAbierto?.id) seleccion.seleccionarSector(sectorId)
  }

  return (
    <section className={`vista-mapa${sectorAbierto ? ' vista-mapa--con-sector' : ''}`}>
      <div className="vista-mapa__mapa">
        <ControlVistaMapa vista={vista} vistas={vistasDisponibles} onCambiarVista={cambiarVista} />
        {satelitePerdido && (
          <p className="vista-mapa__aviso" role="status">
            {TEXTOS_SATELITE.avisoCaidaSatelite}
          </p>
        )}
        {vista !== 'ilustrado' ? (
          <>
            <div className="vista-mapa__mapa-real">
              <Suspense fallback={null}>
                <MapaReal
                  sectores={sectores.sectores}
                  sectorSeleccionado={sectorAbierto?.id ?? null}
                  arboles={arboles.estado === 'listo' ? arboles.arboles : undefined}
                  arbolResaltado={arbolResaltado}
                  claveEspecie={claveEspecie}
                  config={configMapaReal}
                  base={vista}
                  onSeleccionar={alSeleccionarSector}
                  onAbrirArbol={abrirArbol}
                  onResaltarArbol={setArbolResaltado}
                  onCambioDeEstado={alCambiarEstadoMapaReal}
                  onVerIlustrado={() => cambiarVista('ilustrado')}
                />
              </Suspense>
              {faseMapaReal !== 'contenido' && (
                <EsqueletoMapa
                  className="vista-mapa__cubierta esqueleto-capa"
                  etiqueta={TEXTOS_SATELITE.cargando[vista]}
                  silueta={silueta}
                  fase={faseMapaReal}
                />
              )}
            </div>
            <LeyendaMapa
              sectores={sectoresParaLeyenda(sectores.sectores)}
              hayProvisionales={sectores.sectores.some((sector) => sector.properties.provisional)}
              hayEspecieResaltada={sectorAbierto !== undefined && claveEspecie !== null}
            />
          </>
        ) : (
          <MapaSectores
            sectores={sectores.sectores}
            filasConteos={conteos.estado === 'listo' ? conteos.filas : null}
            sectorResaltado={sectorResaltado}
            sectorSeleccionado={sectorAbierto?.id ?? null}
            formasGlifos={formasGlifos}
            onResaltar={setSectorResaltado}
            onSeleccionar={alSeleccionarSector}
            arboles={arboles.estado === 'listo' ? arboles.arboles : undefined}
            arbolResaltado={arbolResaltado}
            claveEspecie={claveEspecie}
            onResaltarArbol={setArbolResaltado}
            onAbrirArbol={abrirArbol}
          />
        )}
      </div>
      {sectorAbierto && (
        <aside
          ref={refHoja}
          className="vista-mapa__panel"
          aria-label={
            arbolCodigo ?? `${TEXTOS_PANEL.hojaInferior}: ${sectorAbierto.properties.nombre}`
          }
        >
          <div className="vista-mapa__asa" aria-hidden="true" {...propsAsa} />
          {arbolCodigo === null ? (
            <PanelSector
              sector={sectorAbierto.properties}
              arboles={arboles}
              conteos={conteos}
              fraseCarga={fraseCarga}
              claveEspecie={claveEspecie}
              onElegirEspecie={elegirEspecie}
              onVolver={cerrarSector}
              onReintentar={arboles.reintentar}
              onReintentarConteos={conteos.reintentar}
            />
          ) : (
            <VistaCartilla
              codigo={arbolCodigo}
              onVolver={cerrarArbol}
              mostrarCodigo={arbolConcreto === arbolCodigo}
            />
          )}
        </aside>
      )}
      {esqueletoQueSeVa}
    </section>
  )
}
