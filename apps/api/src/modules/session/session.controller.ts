import { Controller, Get, Post, Delete, Param, Body, Query, Res } from '@nestjs/common'
import { Response } from 'express'
import { SessionService } from './session.service'
import { CurrentUser } from '../../common/decorators/current-user.decorator'
import { CreateSessionDto, ListSessionsQuery, ExportQuery, ExportFormat } from '@voice-memo/shared'

@Controller('sessions')
export class SessionController {
  constructor(private readonly sessionService: SessionService) {}

  @Post()
  create(@CurrentUser('id') userId: string, @Body() dto: CreateSessionDto) {
    return this.sessionService.create(userId, dto)
  }

  @Get()
  list(@CurrentUser('id') userId: string, @Query() query: ListSessionsQuery) {
    return this.sessionService.list(userId, query)
  }

  @Get(':id')
  detail(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.sessionService.detail(id, userId)
  }

  @Delete(':id')
  delete(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.sessionService.delete(id, userId)
  }

  @Get(':id/export')
  async export(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Query() query: ExportQuery,
    @Res() res: Response,
  ) {
    const content = await this.sessionService.export(id, userId, query.fmt as ExportFormat)

    const contentType = {
      txt: 'text/plain; charset=utf-8',
      md: 'text/markdown; charset=utf-8',
      bilingual: 'text/markdown; charset=utf-8',
    }[query.fmt as ExportFormat]

    res.setHeader('Content-Type', contentType)
    res.setHeader('Content-Disposition', `attachment; filename="session-${id}.${query.fmt}"`)
    res.send(content)
  }
}
