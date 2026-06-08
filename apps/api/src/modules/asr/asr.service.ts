import { Injectable } from '@nestjs/common'
import { PrismaService } from '../../prisma/prisma.service'

@Injectable()
export class AsrService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * 将识别出的最终句子保存到数据库
   */
  async saveUtterance(
    sessionId: string,
    seq: number,
    chineseText: string,
    startTimeMs: number,
    endTimeMs: number,
    confidence: number,
  ) {
    const utterance = await this.prisma.utterance.create({
      data: {
        sessionId,
        seq,
        chineseText,
        startTimeMs,
        endTimeMs,
        confidence,
      },
    })

    // 更新会话计数
    await this.prisma.session.update({
      where: { id: sessionId },
      data: {
        sentenceCount: { increment: 1 },
        durationMs: endTimeMs,
        title: seq === 1 ? chineseText.slice(0, 30) : undefined,
      },
    })

    return utterance
  }
}
