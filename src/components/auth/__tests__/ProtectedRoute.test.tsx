import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { useAuthStore } from '../../../store/authStore'
import { ProtectedRoute } from '../ProtectedRoute'

function renderProtectedRoute(requireAdmin = true) {
  return render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin={requireAdmin}>
              <div>Panel Protegido</div>
            </ProtectedRoute>
          }
        />
        <Route path="/admin/login" element={<div>Pantalla Login Admin</div>} />
        <Route path="/" element={<div>Inicio Público</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      token: null,
      isAuthenticated: false,
      isAdmin: false,
    })
  })

  it('redirige a /admin/login cuando no hay sesión iniciada', () => {
    renderProtectedRoute()
    expect(screen.getByText('Pantalla Login Admin')).toBeInTheDocument()
  })

  it('redirige a / cuando el usuario está autenticado pero no es administrador', () => {
    useAuthStore.setState({
      user: {
        id: 'u1',
        nickname: 'PlayerOne',
        email: 'player@test.com',
        createdAt: '2026-01-01T00:00:00.000Z',
      },
      token: 'mock_token',
      isAuthenticated: true,
      isAdmin: false,
    })

    renderProtectedRoute(true)
    expect(screen.getByText('Inicio Público')).toBeInTheDocument()
  })

  it('renderiza el contenido protegido cuando el usuario tiene rol administrador', () => {
    useAuthStore.setState({
      user: {
        id: 'admin1',
        nickname: 'Admin_CanonD',
        email: 'admin@canondgames.mx',
        role: 'admin',
        createdAt: '2026-01-01T00:00:00.000Z',
      },
      token: 'mock_admin_token',
      isAuthenticated: true,
      isAdmin: true,
    })

    renderProtectedRoute(true)
    expect(screen.getByText('Panel Protegido')).toBeInTheDocument()
  })
})
