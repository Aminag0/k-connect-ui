import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useAuthStore } from '@/store/auth'
import Boards from '@/pages/Boards'
import { server } from './setup'
import { http, HttpResponse } from 'msw'

// Mock the auth store
vi.mock('@/store/auth')

describe('Boards Pagination', () => {
  let queryClient: QueryClient

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    })
    
    const mockUseAuthStore = vi.mocked(useAuthStore)
    mockUseAuthStore.mockReturnValue({
      user: { id: '1', email: 'teacher@test.com', name: 'Teacher', role: 'teacher' },
      isAuthenticated: true,
      isLoading: false,
      login: vi.fn(),
      logout: vi.fn(),
      setUser: vi.fn(),
    })
  })

  it('paginates with page parameter and size=10', async () => {
    // Mock first page response
    server.use(
      http.get('/api/boards', ({ request }) => {
        const url = new URL(request.url)
        const page = url.searchParams.get('page') || '1'
        const size = 10
        
        return HttpResponse.json({
          threads: Array.from({ length: size }, (_, i) => ({
            id: `${page}-${i + 1}`,
            title: `Thread ${page}-${i + 1}`,
            type: 'discussion',
            level: 'primary',
            author: 'Test Author',
            createdAt: new Date().toISOString(),
            replies: 0,
            pinned: false,
            locked: false,
            hidden: false,
          })),
          pagination: {
            page: parseInt(page),
            size,
            total: 25,
            totalPages: 3,
          },
        })
      })
    )

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/boards?page=1']}>
          <Boards />
        </MemoryRouter>
      </QueryClientProvider>
    )

    await waitFor(() => {
      expect(screen.getByText('Thread 1-1')).toBeInTheDocument()
    })

    // Should show 10 items per page
    const threadElements = screen.getAllByText(/Thread 1-/)
    expect(threadElements).toHaveLength(10)
  })

  it('respects type filter', async () => {
    server.use(
      http.get('/api/boards', ({ request }) => {
        const url = new URL(request.url)
        const type = url.searchParams.get('type')
        
        return HttpResponse.json({
          threads: [
            {
              id: '1',
              title: `${type} Thread`,
              type: type || 'discussion',
              level: 'primary',
              author: 'Test Author',
              createdAt: new Date().toISOString(),
              replies: 0,
              pinned: false,
              locked: false,
              hidden: false,
            },
          ],
          pagination: {
            page: 1,
            size: 10,
            total: 1,
            totalPages: 1,
          },
        })
      })
    )

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/boards?type=announcement']}>
          <Boards />
        </MemoryRouter>
      </QueryClientProvider>
    )

    await waitFor(() => {
      expect(screen.getByText('announcement Thread')).toBeInTheDocument()
    })
  })
})