// ============================================================
// API 响应码（前后端共用）
// ============================================================

export const ResCode = {
  // 成功
  SUCCESS: 200,

  // 通用错误 (4xx → 4xx00)
  BAD_REQUEST: 40000,
  UNAUTHORIZED: 40100,
  INVALID_CREDENTIALS: 40101,
  ACCOUNT_LOCKED: 40102,
  ACCOUNT_DEACTIVATED: 40103,
  FORBIDDEN: 40300,
  NOT_FOUND: 40400,
  CONFLICT: 40900,
  EMAIL_ALREADY_EXISTS: 40901,
  RATE_LIMITED: 42900,

  // 校验错误
  VALIDATION_ERROR: 42200,

  // 服务端错误 (5xx → 5xx00)
  INTERNAL_ERROR: 50000,
  ASR_SERVICE_ERROR: 50001,
  TRANSLATION_SERVICE_ERROR: 50002,
  SERVICE_OVERLOADED: 50300,
} as const

export type ResCode = (typeof ResCode)[keyof typeof ResCode]

/** @deprecated 使用 ResCode 替代 */
export const ErrorCode = ResCode
/** @deprecated 使用 ResCode 替代 */
export type ErrorCode = ResCode

export const ResMessages: Record<number, string> = {
  [ResCode.SUCCESS]: 'success',
  [ResCode.BAD_REQUEST]: '参数校验失败',
  [ResCode.UNAUTHORIZED]: '登录已过期，请重新登录',
  [ResCode.INVALID_CREDENTIALS]: '邮箱或密码错误',
  [ResCode.ACCOUNT_LOCKED]: '账号已被临时锁定，请 15 分钟后再试',
  [ResCode.ACCOUNT_DEACTIVATED]: '该账号已被注销',
  [ResCode.FORBIDDEN]: '无权访问该资源',
  [ResCode.NOT_FOUND]: '资源不存在或已被删除',
  [ResCode.CONFLICT]: '资源冲突',
  [ResCode.EMAIL_ALREADY_EXISTS]: '该邮箱已被注册',
  [ResCode.RATE_LIMITED]: '操作太频繁，请稍后再试',
  [ResCode.VALIDATION_ERROR]: '参数校验失败',
  [ResCode.INTERNAL_ERROR]: '系统异常，请稍后重试',
  [ResCode.ASR_SERVICE_ERROR]: '语音识别服务暂时不可用，请稍后重试',
  [ResCode.TRANSLATION_SERVICE_ERROR]: '翻译服务暂时不可用，请稍后重试',
  [ResCode.SERVICE_OVERLOADED]: '系统繁忙，请稍后重试',
}

/** @deprecated 使用 ResMessages 替代 */
export const ErrorMessages = ResMessages

export function getResMessage(code: number): string {
  return ResMessages[code] ?? '未知错误'
}

/** @deprecated 使用 getResMessage 替代 */
export const getErrorMessage = getResMessage

/**
 * 根据 HTTP 状态码推导默认的响应码
 * 400 → 40000, 401 → 40100, ...
 */
export function httpStatusToResCode(status: number): number {
  // 有精确映射的直接返回
  if (status in ResMessages) return status
  // 否则按 status * 100 推导
  return status * 100
}
