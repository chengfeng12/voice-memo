import { api } from './api'
import type {
  CreateSessionRequest,
  CreateSessionResponse,
  SessionItem,
  SessionDetail,
  PaginatedData,
  ExportFormat,
} from '@voice-memo/shared'

export const sessionService = {
  create: async (data?: CreateSessionRequest): Promise<CreateSessionResponse> => {
    const res = await api.post('/sessions', data || {})
    return res.data.data
  },

  list: async (params?: {
    page?: number
    pageSize?: number
    keyword?: string
  }): Promise<{ items: SessionItem[]; pagination: PaginatedData<never>['pagination'] }> => {
    const res = await api.get('/sessions', { params })
    return res.data.data
  },

  detail: async (id: string): Promise<{ session: SessionDetail; utterances: unknown[] }> => {
    const res = await api.get(`/sessions/${id}`)
    return res.data.data
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/sessions/${id}`)
  },

  export: async (id: string, fmt: ExportFormat): Promise<Blob> => {
    const res = await api.get(`/sessions/${id}/export`, {
      params: { fmt },
      responseType: 'blob',
    })
    return res.data
  },
}
