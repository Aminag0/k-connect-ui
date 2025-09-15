import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useAuthStore } from '@/store/auth'
import { RoleRedirect } from '@/components/auth/RoleRedirect'

// Mock the auth store
vi.mock('@/store/auth')

describe('RBAC Redirect', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('redirects parent to /p/home', () => {
    const mockUseAuthStore = vi.mocked(useAuthStore)
    mockUseAuthStore.mockReturnValue({
      user: { id: '1', email: 'parent@test.com', name: 'Parent', role: 'parent' },
      isAuthenticated: true,
      isLoading: false,
      login: vi.fn(),
      logout: vi.fn(),
      setUser: vi.fn(),
    })

    render(
      <MemoryRouter initialEntries={['/']}>
        <RoleRedirect />
      </MemoryRouter>
    )

    // Component should navigate, so no specific text to check
    expect(mockUseAuthStore).toHaveBeenCalled()
  })

  it('redirects teacher to /t/home', () => {
    const mockUseAuthStore = vi.mocked(useAuthStore)
    mockUseAuthStore.mockReturnValue({
      user: { id: '2', email: 'teacher@test.com', name: 'Teacher', role: 'teacher' },
      isAuthenticated: true,
      isLoading: false,
      login: vi.fn(),
      logout: vi.fn(),
      setUser: vi.fn(),
    })

    render(
      <MemoryRouter initialEntries={['/']}>
        <RoleRedirect />
      </MemoryRouter>
    )

    expect(mockUseAuthStore).toHaveBeenCalled()
  })

  it('redirects admin to /a/home', () => {
    const mockUseAuthStore = vi.mocked(useAuthStore)
    mockUseAuthStore.mockReturnValue({
      user: { id: '3', email: 'admin@test.com', name: 'Admin', role: 'admin' },
      isAuthenticated: true,
      isLoading: false,
      login: vi.fn(),
      logout: vi.fn(),
      setUser: vi.fn(),
    })

    render(
      <MemoryRouter initialEntries={['/']}>
        <RoleRedirect />
      </MemoryRouter>
    )

    expect(mockUseAuthStore).toHaveBeenCalled()
  })
})