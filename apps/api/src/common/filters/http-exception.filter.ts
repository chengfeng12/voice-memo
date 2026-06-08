import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common'
import { Request, Response } from 'express'
import { ResCode, getResMessage, httpStatusToResCode } from '@voice-memo/shared'

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name)

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<Response>()
    const request = ctx.getRequest<Request>()

    let status: number
    let body: { code: number; message: string }

    if (exception instanceof HttpException) {
      status = exception.getStatus()
      const exceptionResponse = exception.getResponse()

      if (typeof exceptionResponse === 'object') {
        const resp = exceptionResponse as Record<string, unknown>
        const messages = resp.message

        // ValidationPipe 返回 string[]，取第一条
        const msg = Array.isArray(messages) ? messages[0] : (messages as string)

        body = {
          // 优先使用业务层传入的 code，否则按 status 推导
          code: (resp.code as number) || httpStatusToResCode(status),
          message: typeof msg === 'string' ? msg : exception.message,
        }
      } else {
        body = {
          code: httpStatusToResCode(status),
          message: exceptionResponse as string,
        }
      }
    } else {
      this.logger.error(`Unhandled exception: ${exception}`, (exception as Error).stack)
      status = HttpStatus.INTERNAL_SERVER_ERROR
      body = { code: ResCode.INTERNAL_ERROR, message: getResMessage(ResCode.INTERNAL_ERROR) }
    }

    response.status(status).json({
      code: body.code,
      message: body.message,
      path: request.url,
    })
  }
}
