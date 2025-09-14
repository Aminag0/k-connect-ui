import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/lib/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        
        // Mock authentication - in real app, this would be an API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock users for different roles
        const mockUsers: Record<string, User> = {
          'teacher@school.com': {
            id: '1',
            name: 'Sarah Johnson',
            email: 'teacher@school.com',
            role: 'teacher',
            classIds: ['class-1'],
          },
          'parent@school.com': {
            id: '2',
            name: 'Michael Brown',
            email: 'parent@school.com',
            role: 'parent',
            childrenIds: ['child-1'],
          },
          'admin@school.com': {
            id: '3',
            name: 'Dr. Emily Davis',
            email: 'admin@school.com',
            role: 'admin',
          },
        };

        const user = mockUsers[email];
        if (user && password === 'password') {
          set({ user, isAuthenticated: true, isLoading: false });
        } else {
          set({ isLoading: false });
          throw new Error('Invalid credentials');
        }
      },

      logout: () => {
        set({ user: null, isAuthenticated: false });
      },

      setUser: (user: User) => {
        set({ user, isAuthenticated: true });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);