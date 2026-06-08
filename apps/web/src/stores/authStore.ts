import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { authService } from '../services/authService'
import type { UserProfile, LoginRequest, RegisterRequest } from '@voice-memo/shared'

interface AuthState {
  user: UserProfile | null
  accessToken: string | null
  isAuthenticated: boolean
  isLoading: boolean

  // Actions
  login: (credentials: LoginRequest) => Promise<void>
  register: (data: RegisterRequest) => Promise<void>
  logout: () => Promise<void>
  refreshToken: () => Promise<void>
  setUser: (user: UserProfile) => void
  setTokens: (accessToken: string) => void
  clearAuth: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (credentials) => {
        set({ isLoading: true })
        try {
          const res = await authService.login(credentials)
          set({
            user: res.user,
            accessToken: res.accessToken,
            isAuthenticated: true,
            isLoading: false,
          })
        } catch {
          set({ isLoading: false })
          throw new Error('登录失败')
        }
      },

      register: async (data) => {
        set({ isLoading: true })
        try {
          const res = await authService.register(data)
          debugger
          set({
            user: res.user,
            accessToken: res.accessToken,
            isAuthenticated: true,
            isLoading: false,
          })
        } catch {
          set({ isLoading: false })
          throw new Error('注册失败')
        }
      },

      logout: async () => {
        try {
          await authService.logout()
        } finally {
          set({ user: null, accessToken: null, isAuthenticated: false })
        }
      },

      refreshToken: async () => {
        try {
          const res = await authService.refresh()
          set({ accessToken: res.accessToken })
        } catch {
          set({ user: null, accessToken: null, isAuthenticated: false })
        }
      },

      setUser: (user) => set({ user }),
      setTokens: (accessToken) => set({ accessToken, isAuthenticated: true }),
      clearAuth: () => set({ user: null, accessToken: null, isAuthenticated: false }),
    }),
    {
      name: 'voice-memo-auth',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
)
