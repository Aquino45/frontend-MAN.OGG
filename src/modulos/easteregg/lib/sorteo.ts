// El sorteo del easter egg: función pura, con el azar inyectado (devuelve un número en [0, 1)).
export function debeAparecer(aleatorio: () => number, probabilidad: number): boolean {
  return aleatorio() < probabilidad
}
