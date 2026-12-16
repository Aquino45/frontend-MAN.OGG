// Formulario de entrada con una cuenta del panel. La contraseña no se guarda en ningún sitio.
import { useState, type FormEvent } from 'react'
import { ErrorApi } from '@/api/cliente'
import type { Credenciales } from '@/api/clienteAdmin'
import { LARGO_MAXIMO_CLAVE, LARGO_MAXIMO_USUARIO, TEXTOS_PLACAS } from '@/config/placas'

const MENSAJES_POR_ESTADO: Record<number, string> = {
  401: TEXTOS_PLACAS.credencialesIncorrectas,
  403: TEXTOS_PLACAS.sinAcceso,
  429: TEXTOS_PLACAS.demasiadosIntentos,
}

interface PropsAccesoAdmin {
  alEntrar: (credenciales: Credenciales) => Promise<void>
  // Por qué se cerró la sesión anterior
  aviso?: string
}

export function AccesoAdmin({ alEntrar, aviso }: PropsAccesoAdmin) {
  const [usuario, setUsuario] = useState('')
  const [clave, setClave] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [fallo, setFallo] = useState<string | null>(null)

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault()
    setEnviando(true)
    setFallo(null)
    try {
      await alEntrar({ usuario, clave })
    } catch (error) {
      const estado = error instanceof ErrorApi ? error.estado : 0
      setFallo(MENSAJES_POR_ESTADO[estado] ?? TEXTOS_PLACAS.errorDeAcceso)
      setClave('')
      setEnviando(false)
    }
  }

  const mensaje = fallo ?? aviso

  return (
    <form className="placas__opcion placas__campos placas__acceso" onSubmit={enviar}>
      <p>{TEXTOS_PLACAS.acceso}</p>
      {mensaje && <p role="alert">{mensaje}</p>}
      <label>
        {TEXTOS_PLACAS.usuario}
        <input
          value={usuario}
          required
          autoComplete="username"
          maxLength={LARGO_MAXIMO_USUARIO}
          onChange={(evento) => setUsuario(evento.target.value)}
        />
      </label>
      <label>
        {TEXTOS_PLACAS.clave}
        <input
          type="password"
          value={clave}
          required
          autoComplete="current-password"
          maxLength={LARGO_MAXIMO_CLAVE}
          onChange={(evento) => setClave(evento.target.value)}
        />
      </label>
      <button type="submit" className="boton" disabled={enviando}>
        {enviando ? TEXTOS_PLACAS.entrando : TEXTOS_PLACAS.entrar}
      </button>
    </form>
  )
}
