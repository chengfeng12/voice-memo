import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
} from '@nestjs/websockets'
import { Server, Socket } from 'socket.io'
import { Logger, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { AsrService } from './asr.service'
import { TranslationService } from '../translation/translation.service'

/**
 * ASR WebSocket Gateway
 *
 * 职责：
 * 1. 接收前端 WebSocket 连接（含 JWT 鉴权）
 * 2. 转发音频流到讯飞 RTASR（TODO: 对接讯飞 WS）
 * 3. 将识别结果推送回前端
 * 4. 触发逐句翻译
 */
@WebSocketGateway({
  path: '/api/ws',
  cors: { origin: '*', credentials: true },
})
export class AsrGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server

  private readonly logger = new Logger(AsrGateway.name)
  private readonly sessions = new Map<string, { socketId: string; sessionId: string }>()

  constructor(
    private readonly jwtService: JwtService,
    private readonly asrService: AsrService,
    private readonly translationService: TranslationService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth?.token || client.handshake.query?.token
      if (!token) throw new UnauthorizedException('Token required')

      const payload = this.jwtService.verify(token as string)
      client.data.userId = payload.sub
      client.data.email = payload.email

      this.logger.log(`🔌 Client connected: ${client.id} (${payload.email})`)
    } catch {
      this.logger.warn(`❌ Unauthorized connection: ${client.id}`)
      client.emit('error', { type: 'error', code: 'AUTH_FAILED', message: '认证失败' })
      client.disconnect()
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`🔌 Client disconnected: ${client.id}`)
    // TODO: 清理讯飞连接
  }

  /**
   * 开始识别会话
   */
  @SubscribeMessage('start_session')
  async handleStartSession(client: Socket, payload: { sessionId: string }) {
    this.sessions.set(client.id, { socketId: client.id, sessionId: payload.sessionId })
    client.join(`session:${payload.sessionId}`)

    this.logger.log(`🎤 Session started: ${payload.sessionId}`)

    // TODO: 建立与讯飞 RTASR 的 WebSocket 连接
    // 当前为骨架，返回模拟状态
    this.server.to(`session:${payload.sessionId}`).emit('session_status', {
      type: 'session_status',
      status: 'active',
    })
  }

  /**
   * 接收音频帧（二进制数据）
   */
  @SubscribeMessage('audio_frame')
  handleAudioFrame(client: Socket, _data: ArrayBuffer) {
    // TODO: 转发 PCM 数据到讯飞 WebSocket
    // 当前为骨架
  }

  /**
   * 暂停 / 恢复
   */
  @SubscribeMessage('control')
  handleControl(
    client: Socket,
    payload: { action: 'pause' | 'resume' | 'end'; sessionId: string },
  ) {
    switch (payload.action) {
      case 'pause':
        this.server.to(`session:${payload.sessionId}`).emit('session_status', {
          type: 'session_status',
          status: 'paused',
          reason: 'user_pause',
        })
        break
      case 'resume':
        this.server.to(`session:${payload.sessionId}`).emit('session_status', {
          type: 'session_status',
          status: 'active',
        })
        break
      case 'end':
        this.server.to(`session:${payload.sessionId}`).emit('session_status', {
          type: 'session_status',
          status: 'ended',
        })
        break
    }
  }

  /**
   * 当收到讯飞的最终识别结果时调用
   */
  async onFinalResult(sessionId: string, seq: number, text: string, confidence: number) {
    // 保存到数据库
    const utterance = await this.asrService.saveUtterance(
      sessionId,
      seq,
      text,
      seq * 3000, // 模拟时间戳
      (seq + 1) * 3000,
      confidence,
    )

    // 推送给前端
    this.server.to(`session:${sessionId}`).emit('final', {
      type: 'final',
      utteranceId: utterance.id,
      seq,
      text,
      startTimeMs: seq * 3000,
      endTimeMs: (seq + 1) * 3000,
      confidence,
      timestamp: Date.now(),
    })

    // 触发翻译
    this.translationService.translate(utterance.id, sessionId, seq, text)
  }
}
