// ============================================================
// API 错误码
// ============================================================

export const ErrorCode = {
  // 通用
  BAD_REQUEST: 40001,
  UNAUTHORIZED: 40100,
  INVALID_CREDENTIALS: 40101,
  ACCOUNT_LOCKED: 40102,
  ACCOUNT_DEACTIVATED: 40103,
  FORBIDDEN: 40300,
  NOT_FOUND: 40400,
  EMAIL_ALREADY_EXISTS: 40900,
  RATE_LIMITED: 42900,

  // 业务
  ASR_SERVICE_ERROR: 50001,
  TRANSLATION_SERVICE_ERROR: 50002,
  SERVICE_OVERLOADED: 50300,
  INTERNAL_ERROR: 50099,
} as const
export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode]

export const ErrorMessages: Record<number, string> = {
  [ErrorCode.BAD_REQUEST]: '参数校验失败',
  [ErrorCode.UNAUTHORIZED]: '登录已过期，请重新登录',
  [ErrorCode.INVALID_CREDENTIALS]: '邮箱或密码错误',
  [ErrorCode.ACCOUNT_LOCKED]: '账号已被临时锁定，请 15 分钟后再试',
  [ErrorCode.ACCOUNT_DEACTIVATED]: '该账号已被注销',
  [ErrorCode.FORBIDDEN]: '无权访问该资源',
  [ErrorCode.NOT_FOUND]: '资源不存在或已被删除',
  [ErrorCode.EMAIL_ALREADY_EXISTS]: '该邮箱已被注册',
  [ErrorCode.RATE_LIMITED]: '操作太频繁，请稍后再试',
  [ErrorCode.ASR_SERVICE_ERROR]: '语音识别服务暂时不可用，请稍后重试',
  [ErrorCode.TRANSLATION_SERVICE_ERROR]: '翻译服务暂时不可用，请稍后重试',
  [ErrorCode.SERVICE_OVERLOADED]: '系统繁忙，请稍后重试',
  [ErrorCode.INTERNAL_ERROR]: '系统异常，请稍后重试',
}

export function getErrorMessage(code: number): string {
  return ErrorMessages[code] ?? '未知错误'
}
