import { api } from './api'
import type {
  LoginRequest,
  RegisterRequest,
  LoginResponse,
  RegisterResponse,
  RefreshTokenResponse,
  UserProfile,
  UpdateProfileRequest,
} from '@voice-memo/shared'

export const authService = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const res = await api.post('/auth/login', data)
    return res.data.data
  },

  register: async (data: RegisterRequest): Promise<RegisterResponse> => {
    const res = await api.post('/auth/register', data)
    return res.data.data
  },

  refresh: async (): Promise<RefreshTokenResponse> => {
    const res = await api.post('/auth/refresh')
    return res.data.data
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout')
  },

  forgotPassword: async (email: string): Promise<void> => {
    await api.post('/auth/forgot-password', { email })
  },

  resetPassword: async (token: string, newPassword: string): Promise<void> => {
    await api.post('/auth/reset-password', { token, newPassword })
  },

  getProfile: async (): Promise<UserProfile> => {
    const res = await api.get('/user/profile')
    return res.data.data
  },

  updateProfile: async (data: UpdateProfileRequest): Promise<Partial<UserProfile>> => {
    const res = await api.patch('/user/profile', data)
    return res.data.data
  },
}
