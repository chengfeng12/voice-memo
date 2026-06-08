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
    const res = await api.post<LoginResponse>('/auth/login', data)
    return res.data
  },

  register: async (data: RegisterRequest): Promise<RegisterResponse> => {
    const res = await api.post<RegisterResponse>('/auth/register', data)
    return res.data
  },

  refresh: async (): Promise<RefreshTokenResponse> => {
    const res = await api.post<RefreshTokenResponse>('/auth/refresh')
    return res.data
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
    const res = await api.get<UserProfile>('/user/profile')
    return res.data
  },

  updateProfile: async (data: UpdateProfileRequest): Promise<Partial<UserProfile>> => {
    const res = await api.patch<Partial<UserProfile>>('/user/profile', data)
    return res.data
  },
}
