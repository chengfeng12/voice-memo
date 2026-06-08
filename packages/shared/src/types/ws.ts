// ============================================================
// WebSocket 消息类型
// ============================================================

/** 服务端 → 客户端 消息类型 */
export type WsServerMessage =
  | WsPartialResult
  | WsFinalResult
  | WsTranslation
  | WsTranslationError
  | WsSessionStatus
  | WsError

export interface WsPartialResult {
  type: 'partial'
  seq: number
  text: string
  confidence: number
  timestamp: number
}

export interface WsFinalResult {
  type: 'final'
  utteranceId: string
  seq: number
  text: string
  startTimeMs: number
  endTimeMs: number
  confidence: number
  timestamp: number
}

export interface WsTranslation {
  type: 'translation'
  utteranceId: string
  seq: number
  text: string
  engine: string
  latencyMs: number
  timestamp: number
}

export interface WsTranslationError {
  type: 'translation_error'
  utteranceId: string
  seq: number
  error: string
  timestamp: number
}

export interface WsSessionStatus {
  type: 'session_status'
  status: 'active' | 'paused' | 'ended'
  reason?: string
}

export interface WsError {
  type: 'error'
  code: string
  message: string
  retryCount?: number
}
