// ============================================================
// 业务枚举
// ============================================================

export const SessionStatus = {
  ACTIVE: 'active',
  PAUSED: 'paused',
  ENDED: 'ended',
} as const
export type SessionStatus = (typeof SessionStatus)[keyof typeof SessionStatus]

export const TranslationEngine = {
  DEEPL: 'deepl',
  TENCENT: 'tencent',
  FALLBACK: 'fallback',
} as const
export type TranslationEngine = (typeof TranslationEngine)[keyof typeof TranslationEngine]

export const ExportFormat = {
  TXT: 'txt',
  MD: 'md',
  BILINGUAL: 'bilingual',
} as const
export type ExportFormat = (typeof ExportFormat)[keyof typeof ExportFormat]

export const UserStatus = {
  ACTIVE: 'active',
  DEACTIVATED: 'deactivated',
} as const
export type UserStatus = (typeof UserStatus)[keyof typeof UserStatus]
