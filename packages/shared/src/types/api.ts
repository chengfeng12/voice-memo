// ============================================================
// API 通用响应格式
// ============================================================

export interface ApiResponse<T = unknown> {
  code: number
  message?: string
  data?: T
}

export interface PaginatedData<T> {
  items: T[]
  pagination: PaginationMeta
}

export interface PaginationMeta {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export interface PaginationQuery {
  page?: number
  pageSize?: number
}
