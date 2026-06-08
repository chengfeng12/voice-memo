import { useAuthStore } from '../stores/authStore'
import { ResCode } from '@voice-memo/shared/constants'
import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

export interface ApiError {
  code: number
  message: string
  path?: string
}

/** 从响应体中提取的标准化错误 */
export class ApiResponseError extends Error {
  code: number
  path?: string

  constructor(err: ApiError) {
    super(err.message)
    this.name = 'ApiResponseError'
    this.code = err.code
    this.path = err.path
  }
}

export const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

// ===== 请求拦截器：自动附带 Access Token =====
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = useAuthStore.getState().accessToken
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ===== 响应拦截器：统一 unwrap { code, data, message } =====
api.interceptors.response.use(
  (response) => {
    const body = response.data

    // 非 JSON 响应（如 Blob），直接透传
    if (!body || typeof body !== 'object' || body instanceof Blob) {
      return response
    }

    // code === ResCode.SUCCESS: 成功，unwrap 到 data
    if (body.code === ResCode.SUCCESS) {
      response.data = body.data
      return response
    }

    // code !== ResCode.SUCCESS（业务错误）
    throw new ApiResponseError({
      code: body.code ?? ResCode.INTERNAL_ERROR,
      message: body.message ?? '请求失败',
      path: body.path,
    })
  },
  async (error) => {
    // HTTP 层面的错误（网络断开、CORS 等，axios 才走到这里）
    // 注意：code !== 200 的业务错误在 success 分支已处理，
    // 这里只处理真正的网络/HTTP 错误
    if (!error.response) {
      throw new ApiResponseError({ code: 0, message: '网络异常，请检查连接' })
    }

    const originalRequest = error.config

    // ===== 401 自动刷新 Token =====
    if (error.response?.status === 401 && !originalRequest._retry) {
      // refresh 接口本身 401 → 清除登录态
      if (originalRequest.url?.includes('/auth/refresh')) {
        useAuthStore.getState().clearAuth()
        throw new ApiResponseError({ code: ResCode.UNAUTHORIZED, message: '登录已过期，请重新登录' })
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then(() => api(originalRequest))
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        await useAuthStore.getState().refreshToken()
        processQueue(null)
        originalRequest.headers.Authorization = `Bearer ${useAuthStore.getState().accessToken}`
        return api(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError as Error)
        useAuthStore.getState().clearAuth()
        window.location.href = '/login'
        throw new ApiResponseError({ code: ResCode.UNAUTHORIZED, message: '登录已过期，请重新登录' })
      } finally {
        isRefreshing = false
      }
    }

    // 其他 HTTP 错误（403, 404, 500 等）
    const body = error.response.data
    throw new ApiResponseError({
      code: body?.code ?? error.response.status * 100,
      message: body?.message ?? `请求失败 (${error.response.status})`,
      path: body?.path,
    })
  },
)

// ===== Token 刷新队列管理 =====
let isRefreshing = false
let failedQueue: Array<{
  resolve: (value?: unknown) => void
  reject: (reason?: unknown) => void
}> = []

function processQueue(error: Error | null) {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve()))
  failedQueue = []
}
