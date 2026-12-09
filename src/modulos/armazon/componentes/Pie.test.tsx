import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { obtenerArbolesDeSector, obtenerSectores } from '@/api/cliente'
import { TEXTOS_ARMAZON, URL_LICENCIA_ODBL } from '@/config/constantes'
import { Pie } from './Pie'

vi.mock('@/api/cliente', async (importarOriginal) => ({
  ...(await importarOriginal<typeof import('@/api/cliente')>()),
  obtenerSectores: vi.fn(),
  obtenerArbolesDeSector: vi.fn(),
}))

function verPie() {
  return render(
    <MemoryRouter>
      <Pie />
    </MemoryRouter>,
  )
}

describe('Pie', () => {
  it('trae el crédito de OpenStreetMap con enlace real a la licencia ODbL', () => {
    verPie()
    const credito = screen.getByText(
      (_, elemento) =>
        elemento?.tagName === 'P' &&
        elemento.textContent ===
          `${TEXTOS_ARMAZON.creditoContorno} (${TEXTOS_ARMAZON.nombreLicencia})`,
    )
    expect(credito).toBeInTheDocument()
    const enlace = screen.getByRole('link', { name: TEXTOS_ARMAZON.nombreLicencia })
    expect(enlace).toHaveAttribute('href', URL_LICENCIA_ODBL)
    expect(URL_LICENCIA_ODBL).toMatch(/^https:\/\//)
  })

  it('es un contentinfo', () => {
    verPie()
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
  })

  it('no pide datos a la API ni dice nada sobre el origen de los datos', () => {
    verPie()
    expect(obtenerSectores).not.toHaveBeenCalled()
    expect(obtenerArbolesDeSector).not.toHaveBeenCalled()
    expect(screen.getByRole('contentinfo').textContent).not.toMatch(/datos de (campo|ejemplo)/)
  })

  it('ningún texto fijo del código afirma qué sectores son reales', () => {
    expect(Object.keys(TEXTOS_ARMAZON)).not.toContain('notaDatos')
  })
})
