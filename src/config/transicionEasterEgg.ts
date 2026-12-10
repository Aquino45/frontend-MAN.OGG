// La salida del easter egg: una ventana que se rompe (fragmentos poligonales que caen y se desvanecen).
// Todo en constantes con nombre; los estilos leen las duraciones de variables CSS que salen de aquí.

// Fragmentos de la rotura (número par: la mitad en el anillo interior y la mitad en el exterior)
export const ROTURA_FRAGMENTOS = 14
// Cuánto dura la caída de cada fragmento
export const ROTURA_DURACION_MS = 700
// Retardo escalonado: el primer fragmento cae a los 0 ms y el último a este
export const ROTURA_RETARDO_MAX_MS = 150
// Cuánto se ven las grietas solas antes de que caiga el primer fragmento
export const ROTURA_GRIETAS_MS = 120
// Giro máximo (±) de un fragmento al caer
export const ROTURA_GIRO_MAX_GRADOS = 6
// Todo el cierre, de la primera grieta a que cae el último fragmento
export const ROTURA_TOTAL_MS = ROTURA_GRIETAS_MS + ROTURA_RETARDO_MAX_MS + ROTURA_DURACION_MS

// Con «reducir movimiento»: un fundido corto de opacidad
export const FUNDIDO_REDUCIDO_MS = 200

// La música baja su volumen a 0 en MUSICA_FADE_MS, en MUSICA_FADE_PASOS escalones
export const MUSICA_FADE_MS = 500
export const MUSICA_FADE_PASOS = 5

// Punto de impacto por defecto (% de la ventana): el centro
export const IMPACTO_CENTRO = [50, 50] as const
// El impacto se mantiene dentro de este margen (%) para que no salgan fragmentos de sliver
export const IMPACTO_MARGEN_PCT = 8
