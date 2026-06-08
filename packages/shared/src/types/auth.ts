// ============================================================
// 用户 + 认证相关类型
// ============================================================

export interface UserProfile {
  id: string
  email: string
  nickname: string
  avatarUrl: string | null
  createdAt: string
}

export interface LoginRequest {
  email: string
  password: string
  rememberMe?: boolean
}

export interface RegisterRequest {
  email: string
  password: string
}

export interface LoginResponse {
  user: UserProfile
  accessToken: string
  expiresIn: number
}

export interface RegisterResponse {
  user: UserProfile
  accessToken: string
  expiresIn: number
}

export interface RefreshTokenResponse {
  accessToken: string
  expiresIn: number
}

export interface ForgotPasswordRequest {
  email: string
}

export interface ResetPasswordRequest {
  token: string
  newPassword: string
}

export interface UpdateProfileRequest {
  nickname?: string
}
