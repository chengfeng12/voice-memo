import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../../prisma/prisma.service'
import { CreateSessionDto, ListSessionsQuery, ExportFormat } from '@voice-memo/shared'

@Injectable()
export class SessionService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateSessionDto) {
    const session = await this.prisma.session.create({
      data: {
        userId,
        sourceLang: dto.sourceLang || 'zh-CN',
        targetLang: dto.targetLang || 'en-US',
      },
    })

    const wsUrl = `${process.env.VITE_WS_URL || 'ws://localhost:3000'}/api/ws/sessions/${session.id}/stream`

    return {
      id: session.id,
      title: session.title,
      status: session.status,
      wsUrl,
      createdAt: session.createdAt.toISOString(),
    }
  }

  private readonly SORT_FIELD_MAP: Record<string, string> = {
    created_at: 'createdAt',
    updated_at: 'updatedAt',
    sentence_count: 'sentenceCount',
    duration_ms: 'durationMs',
  }

  async list(userId: string, query: ListSessionsQuery) {
    const { page = 1, pageSize = 20, keyword, sortBy = 'created_at', sortOrder = 'desc' } = query

    const where: Record<string, unknown> = { userId }
    if (keyword) {
      // TODO: 全文搜索（pg_trgm 或 Prisma full-text search）
      where.title = { contains: keyword }
    }

    const prismaSortField = this.SORT_FIELD_MAP[sortBy] || 'createdAt'

    const [items, total] = await Promise.all([
      this.prisma.session.findMany({
        where,
        orderBy: { [prismaSortField]: sortOrder },
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: {
          id: true,
          title: true,
          sentenceCount: true,
          durationMs: true,
          sourceLang: true,
          targetLang: true,
          status: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      this.prisma.session.count({ where }),
    ])

    return {
      items,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    }
  }

  async detail(sessionId: string, userId: string) {
    const session = await this.prisma.session.findFirst({
      where: { id: sessionId, userId },
      select: {
        id: true,
        title: true,
        sentenceCount: true,
        durationMs: true,
        status: true,
        createdAt: true,
      },
    })

    if (!session) throw new NotFoundException('会话不存在或已被删除')

    const utterances = await this.prisma.utterance.findMany({
      where: { sessionId },
      orderBy: { seq: 'asc' },
      include: {
        translation: true,
      },
    })

    return {
      session,
      utterances: utterances.map((u) => ({
        id: u.id,
        seq: u.seq,
        chineseText: u.chineseText,
        startTimeMs: u.startTimeMs,
        endTimeMs: u.endTimeMs,
        confidence: u.confidence,
        translation: u.translation
          ? {
              englishText: u.translation.englishText,
              engine: u.translation.engine,
              latencyMs: u.translation.latencyMs,
            }
          : null,
      })),
    }
  }

  async delete(sessionId: string, userId: string) {
    const session = await this.prisma.session.findFirst({
      where: { id: sessionId, userId },
    })
    if (!session) throw new NotFoundException('会话不存在或已被删除')

    await this.prisma.session.delete({ where: { id: sessionId } })
    return { message: '会话已删除' }
  }

  async export(sessionId: string, userId: string, format: ExportFormat) {
    const { utterances } = await this.detail(sessionId, userId)

    switch (format) {
      case 'txt':
        return utterances.map((u) => u.chineseText).join('\n\n')
      case 'md':
        return this.exportMarkdown(utterances)
      case 'bilingual':
        return this.exportBilingual(utterances)
      default:
        return ''
    }
  }

  private exportMarkdown(utterances: Array<Record<string, unknown>>): string {
    const lines = utterances.map((u, i) => {
      const trans = (u as { translation?: { englishText: string } }).translation
      return `| ${i + 1} | ${u.chineseText} | ${trans?.englishText || ''} |`
    })
    return ['| # | 中文 | English |', '|---|------|---------|', ...lines].join('\n')
  }

  private exportBilingual(utterances: Array<Record<string, unknown>>): string {
    return utterances
      .map((u) => {
        const trans = (u as { translation?: { englishText: string } }).translation
        return `### ${u.chineseText}\n> ${trans?.englishText || '(未翻译)'}`
      })
      .join('\n\n')
  }
}
