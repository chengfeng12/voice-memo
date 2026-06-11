import { io, Socket } from 'socket.io-client'
import { useAuthStore } from '../stores/authStore'
import { useRecognitionStore } from '../stores/recognitionStore'
import type { WsServerMessage } from '@voice-memo/shared'

/**
 * ASR WebSocket 服务
 *
 * 职责：
 * 1. 建立到后端 ASR Gateway 的 socket.io 长连接（JWT 鉴权）
 * 2. 发送音频帧到服务端
 * 3. 接收识别/翻译结果并写入 recognitionStore
 * 4. 断线自动重连 + 状态恢复
 */

class AsrWebSocketService {
  private socket: Socket | null = null
  private readonly baseUrl: string
  private sessionId: string | null = null
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null
  private maxReconnectAttempts = 5
  private reconnectAttempts = 0
  private reconnectDelay = 1000

  constructor() {
    this.baseUrl = import.meta.env.VITE_WS_URL || 'http://localhost:3000'
  }

  /**
   * 连接到 ASR Gateway
   */
  connect(sessionId: string): void {
    if (this.socket?.connected) {
      this.disconnect()
    }

    this.sessionId = sessionId
    const token = useAuthStore.getState().accessToken
    if (!token) {
      console.error('[ASR WS] No access token available')
      return
    }

    this.socket = io(this.baseUrl, {
      path: '/api/ws',
      auth: { token },
      transports: ['websocket'],
      reconnection: false, // 我们自己管理重连逻辑
      timeout: 10000,
    })

    this.socket.on('connect', () => {
      console.log(`[ASR WS] Connected: ${this.socket?.id}`)
      this.reconnectAttempts = 0
      this.socket?.emit('start_session', { sessionId })
      useRecognitionStore.getState().setStatus('recording')
    })

    this.socket.on('disconnect', (reason) => {
      console.warn(`[ASR WS] Disconnected: ${reason}`)
      this.tryReconnect()
    })

    this.socket.on('connect_error', (err) => {
      console.error(`[ASR WS] Connection error:`, err.message)
      this.tryReconnect()
    })

    // 统一消息处理
    this.socket.on('partial', (msg: WsServerMessage) => {
      useRecognitionStore.getState().handleWsMessage(msg)
    })
    this.socket.on('final', (msg: WsServerMessage) => {
      useRecognitionStore.getState().handleWsMessage(msg)
    })
    this.socket.on('translation', (msg: WsServerMessage) => {
      useRecognitionStore.getState().handleWsMessage(msg)
    })
    this.socket.on('session_status', (msg: WsServerMessage) => {
      useRecognitionStore.getState().handleWsMessage(msg)
    })
    this.socket.on('error', (msg: WsServerMessage) => {
      console.error(`[ASR WS] Server error [${msg.code}]: ${msg.message}`)
      useRecognitionStore.getState().handleWsMessage(msg)
    })
  }

  /**
   * 发送音频帧（Int16 PCM 数据）
   */
  sendAudioFrame(pcmData: ArrayBuffer): void {
    if (!this.socket?.connected) return
    this.socket.emit('audio_frame', pcmData)
  }

  /**
   * 发送控制命令
   */
  sendControl(action: 'pause' | 'resume' | 'end'): void {
    if (!this.socket?.connected || !this.sessionId) return
    this.socket.emit('control', { action, sessionId: this.sessionId })
  }

  /**
   * 断开连接
   */
  disconnect(): void {
    this.clearReconnectTimer()
    if (this.socket) {
      this.socket.removeAllListeners()
      this.socket.disconnect()
      this.socket = null
    }
    this.sessionId = null
    this.reconnectAttempts = 0
  }

  /**
   * 获取当前连接状态
   */
  get isConnected(): boolean {
    return this.socket?.connected ?? false
  }

  /**
   * 带指数退避的重连
   */
  private tryReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('[ASR WS] Max reconnect attempts reached')
      useRecognitionStore.getState().setStatus('ended')
      return
    }

    this.reconnectAttempts++
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1)
    console.log(`[ASR WS] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`)

    this.reconnectTimer = setTimeout(() => {
      if (this.sessionId) {
        this.connect(this.sessionId)
      }
    }, delay)
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
  }
}

/** 全局单例 */
export const asrWsService = new AsrWebSocketService()
