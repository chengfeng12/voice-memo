import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PrismaService } from '../../prisma/prisma.service'

/**
 * 翻译服务
 *
 * 职责：
 * 1. 维护按 session+seq 的翻译队列
 * 2. 调用 DeepL API（主）/ 腾讯翻译（降级）
 * 3. 翻译结果写入 DB → WebSocket 推送前端
 */
@Injectable()
export class TranslationService {
  private readonly logger = new Logger(TranslationService.name)
  private readonly queues = new Map<string, Array<() => Promise<void>>>()

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  /**
   * 将句子加入翻译队列
   */
  translate(utteranceId: string, sessionId: string, seq: number, chineseText: string) {
    const key = sessionId + '_' + seq

    const task = async () => {
      const startTime = Date.now()
      try {
        const englishText = await this.callDeepL(chineseText)
        const latencyMs = Date.now() - startTime

        await this.prisma.translation.create({
          data: {
            utteranceId,
            englishText,
            engine: 'deepl',
            latencyMs,
          },
        })

        this.logger.log(`✅ Translated [${seq}]: "${chineseText.slice(0, 30)}..." → DeepL (${latencyMs}ms)`)

        // TODO: 通过 WebSocket 推送给前端
        // this.asrGateway.sendTranslation(sessionId, seq, utteranceId, englishText, latencyMs)
      } catch (error) {
        this.logger.error(`❌ Translation failed [${seq}]: ${error}`)
        // TODO: 降级到腾讯翻译，或标记翻译失败
      }
    }

    // 队列调度简化版：直接异步执行（后续可改为严格顺序队列）
    task()
  }

  /**
   * 调用 DeepL API
   */
  private async callDeepL(text: string): Promise<string> {
    const apiKey = this.config.get<string>('DEEPL_API_KEY')
    const apiUrl = this.config.get<string>('DEEPL_API_URL', 'https://api-free.deepl.com/v2')

    if (!apiKey) {
      this.logger.warn('⚠️ DEEPL_API_KEY not configured, returning mock translation')
      return `[Mock] ${text}`
    }

    const response = await fetch(`${apiUrl}/translate`, {
      method: 'POST',
      headers: {
        'Authorization': `DeepL-Auth-Key ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: [text],
        source_lang: 'ZH',
        target_lang: 'EN-US',
        split_sentences: 'nonewlines',
        preserve_formatting: true,
      }),
    })

    if (!response.ok) {
      throw new Error(`DeepL API error: ${response.status} ${response.statusText}`)
    }

    const data = (await response.json()) as { translations: Array<{ text: string }> }
    return data.translations[0]?.text || ''
  }
}
