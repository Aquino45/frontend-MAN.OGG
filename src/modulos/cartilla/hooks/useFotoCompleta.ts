// La foto grande de un árbol concreto (viene solo en su detalle). Es un extra de la cartilla: si la
// petición falla, devuelve null y se queda la miniatura.
import { useEffect, useState } from 'react'
import { obtenerArbol } from '@/api/cliente'

export function useFotoCompleta(codigo: string | null): string | null {
  const [resultado, setResultado] = useState<{ codigo: string; url: string | null } | null>(null)

  useEffect(() => {
    if (codigo === null) return
    const controlador = new AbortController()
    obtenerArbol(codigo, { signal: controlador.signal })
      .then((arbol) => setResultado({ codigo, url: arbol.foto_url }))
      .catch(() => {
        if (!controlador.signal.aborted) setResultado({ codigo, url: null })
      })
    return () => controlador.abort()
  }, [codigo])

  return resultado !== null && resultado.codigo === codigo ? resultado.url : null
}
