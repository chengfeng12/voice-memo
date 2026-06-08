import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common'
import { Request, Response } from 'express'

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name)

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<Response>()
    const request = ctx.getRequest<Request>()

    let status: number
    let body: { code: number; message: string; path?: string }

    if (exception instanceof HttpException) {
      status = exception.getStatus()
      const exceptionResponse = exception.getResponse()
      body =
        typeof exceptionResponse === 'object'
          ? {
              code: (exceptionResponse as Record<string, unknown>).code as number,
              message: (exceptionResponse as Record<string, unknown>).message as string,
            }
          : { code: status * 100, message: exception.message }
    } else {
      this.logger.error(`Unhandled exception: ${exception}`, (exception as Error).stack)
      status = HttpStatus.INTERNAL_SERVER_ERROR
      body = { code: 50099, message: '系统异常，请稍后重试' }
    }

    response.status(status).json({
      ...body,
      path: request.url,
    })
  }
}
