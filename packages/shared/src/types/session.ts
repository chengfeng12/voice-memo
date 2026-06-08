// ============================================================
// 会话 / 语句 / 翻译相关类型
// ============================================================

export type SessionStatus = 'active' | 'paused' | 'ended'

export interface CreateSessionRequest {
  sourceLang?: string
  targetLang?: string
}

export interface CreateSessionResponse {
  id: string
  title: string
  status: SessionStatus
  wsUrl: string
  createdAt: string
}

export interface SessionItem {
  id: string
  title: string
  sentenceCount: number
  durationMs: number
  sourceLang: string
  targetLang: string
  status: SessionStatus
  createdAt: string
  updatedAt: string
}

export interface SessionDetail {
  id: string
  title: string
  sentenceCount: number
  durationMs: number
  status: SessionStatus
  createdAt: string
}

export interface UtteranceItem {
  id: string
  seq: number
  chineseText: string
  startTimeMs: number
  endTimeMs: number
  confidence: number
  createdAt: string
  translation: TranslationItem | null
}

export interface TranslationItem {
  englishText: string
  engine: TranslationEngine
  latencyMs: number
}

export type TranslationEngine = 'deepl' | 'tencent' | 'fallback'

export type ExportFormat = 'txt' | 'md' | 'bilingual'
