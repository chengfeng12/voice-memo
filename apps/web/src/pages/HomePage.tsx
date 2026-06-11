import { useState, useCallback, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { sessionService } from '../services/sessionService'
import { asrWsService } from '../services/wsService'
import { useRecognitionStore } from '../stores/recognitionStore'
import Icon from '../components/icons/Icon'
import { useAudioCapture, isAudioWorkletSupported } from '../hooks/useAudioCapture'

function formatDuration(ms: number): string {
  const s = Math.floor(ms / 1000)
  const m = Math.floor(s / 60)
  const h = Math.floor(m / 60)
  return [h, m % 60, s % 60].map((v) => String(v).padStart(2, '0')).join(':')
}

export default function HomePage() {
  const {
    status,
    utterances,
    currentPartial,
    durationMs,
    startSession,
    setStatus,
    startTimer,
    stopTimer,
    reset,
  } = useRecognitionStore()

  const [startStep, setStartStep] = useState<'idle' | 'creating_session' | 'requesting_mic' | 'connecting' | 'ready'>('idle')
  const [error, setError] = useState<string | null>(null)

  // ---- Audio Capture ----
  const onAudioChunk = useCallback((chunk: ArrayBuffer) => {
    asrWsService.sendAudioFrame(chunk)
  }, [])

  const capture = useAudioCapture(
    { sampleRate: 16000, chunkSamples: 1600 },
    onAudioChunk,
  )

  // Automatically sync audio capture state to timer
  const prevCaptureStatus = useRef(capture.state.status)
  useEffect(() => {
    const prev = prevCaptureStatus.current
    const curr = capture.state.status
    prevCaptureStatus.current = curr

    if (prev !== 'recording' && curr === 'recording') {
      startTimer()
    }
    if (prev === 'recording' && curr !== 'recording') {
      stopTimer()
    }
  }, [capture.state.status, startTimer, stopTimer])

  // ---- Handlers ----
  const handleStart = async () => {
    setError(null)
    setStartStep('creating_session')

    try {
      // Step 1: 创建后端会话
      const session = await sessionService.create({ sourceLang: 'zh-CN', targetLang: 'en-US' })
      startSession(session.id)

      // Step 2: 请求麦克风权限 & 初始化 AudioContext
      setStartStep('requesting_mic')
      await capture.request()
      if (capture.state.status === 'error') {
        // capture.request 内部已设置 error state
        return
      }

      // Step 3: 连接 WebSocket
      setStartStep('connecting')
      asrWsService.connect(session.id)

      // Step 4: 开始采集
      capture.start()
      setStartStep('ready')
    } catch (err) {
      const message = err instanceof Error ? err.message : '启动失败，请重试'
      setError(message)
      setStartStep('idle')
    }
  }

  const handlePause = () => {
    if (capture.state.status === 'recording') {
      capture.pause()
      asrWsService.sendControl('pause')
      setStatus('paused')
    } else {
      // resume
      capture.start()
      asrWsService.sendControl('resume')
      setStatus('recording')
    }
  }

  const handleStop = () => {
    capture.stop()
    asrWsService.sendControl('end')
    asrWsService.disconnect()
    stopTimer()
    setStatus('ended')
    setStartStep('idle')
  }

  const handleNewSession = () => {
    reset()
    setError(null)
    setStartStep('idle')
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      capture.stop()
      asrWsService.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ---- Browser compatibility warning ----
  if (status === 'idle' && startStep === 'idle' && !isAudioWorkletSupported()) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100dvh-64px)] px-4 text-center">
        <div className="card p-8 max-w-md">
          <Icon name="exclamation-triangle" className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-stone-900 dark:text-stone-100 mb-2">
            浏览器不支持
          </h3>
          <p className="text-sm text-stone-500 dark:text-stone-400">
            请使用最新版 Chrome、Edge 或 Firefox 浏览器访问，并在 HTTPS 环境下使用麦克风功能。
          </p>
        </div>
      </div>
    )
  }

  // ===== Idle / Starting State =====
  if (status === 'idle') {
    const isLoading = startStep !== 'idle'

    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100dvh-64px)] px-4 text-center">
        {/* 大圆麦克风按钮 */}
        <div className="relative mb-10">
          {isLoading ? (
            // Loading spinner
            <div className="relative w-28 h-28 rounded-full bg-accent-600 text-white flex items-center justify-center shadow-lg shadow-accent-500/20">
              <Icon name="spinner" className="w-10 h-10" strokeWidth={3} />
            </div>
          ) : (
            <>
              <div className="absolute inset-0 w-28 h-28 rounded-full bg-accent-200/40 dark:bg-accent-900/20 animate-pulse-recording" />
              <button
                onClick={handleStart}
                className="relative w-28 h-28 rounded-full bg-accent-600 hover:bg-accent-700
                           text-white flex items-center justify-center
                           shadow-lg shadow-accent-500/20
                           active:scale-95 transition-all duration-200"
              >
                <Icon name="microphone" className="w-10 h-10" />
              </button>
            </>
          )}
        </div>

        {/* 状态文案 */}
        {isLoading ? (
          <>
            <h2 className="text-xl font-semibold text-stone-900 dark:text-stone-100 tracking-tight mb-2">
              {startStep === 'creating_session' && '创建会话中...'}
              {startStep === 'requesting_mic' && '正在请求麦克风权限...'}
              {startStep === 'connecting' && '正在连接语音服务...'}
            </h2>
            <p className="text-stone-500 dark:text-stone-400 text-sm">
              请稍候
            </p>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-semibold text-stone-900 dark:text-stone-100 tracking-tight mb-2">
              点击麦克风开始识别
            </h2>
            <p className="text-stone-500 dark:text-stone-400 text-sm max-w-[40ch]">
              说的每一句话，即刻变成中英双语文字
            </p>
          </>
        )}

        {/* 错误提示 */}
        {error && (
          <div className="mt-4 px-4 py-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
            <button
              onClick={() => { setError(null); setStartStep('idle') }}
              className="mt-1 text-xs text-red-600 dark:text-red-500 underline"
            >
              重试
            </button>
          </div>
        )}
      </div>
    )
  }

  // ===== Active / Ended State =====
  const isEnded = status === 'ended'

  return (
    <div className="page-container py-6">
      {/* 顶部控制栏 */}
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          {/* 状态指示灯 */}
          <div className={
            capture.state.status === 'recording' ? 'status-dot-recording' :
            capture.state.status === 'paused' ? 'status-dot-paused' :
            'status-dot-stopped'
          } />

          <span className="text-sm font-medium text-stone-700 dark:text-stone-300">
            {capture.state.status === 'recording' ? '识别中' :
             capture.state.status === 'paused' ? '已暂停' : '已结束'}
          </span>

          {/* 计时器 */}
          <span className="font-mono text-sm text-stone-500 dark:text-stone-400 tabular-nums">
            {formatDuration(durationMs)}
          </span>

          {!isEnded && currentPartial && (
            <span className="hidden sm:inline text-xs text-accent-600 dark:text-accent-400 animate-pulse">
              实时转写中...
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isEnded ? (
            <>
              <Link to={`/history`} className="btn-secondary text-sm">
                查看历史
              </Link>
              <button onClick={handleNewSession} className="btn-primary text-sm">
                开始新会话
              </button>
            </>
          ) : (
            <>
              <button onClick={handlePause} className="btn-secondary text-sm">
                <Icon name={capture.state.status === 'paused' ? 'play' : 'pause'} className="w-4 h-4" />
                {capture.state.status === 'paused' ? '继续' : '暂停'}
              </button>
              <button onClick={handleStop} className="btn-danger text-sm">
                <Icon name="stop" className="w-4 h-4" />
                停止
              </button>
            </>
          )}
        </div>
      </div>

      {/* 双语对照区 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 中文 */}
        <div className="card p-5">
          <h3 className="text-xs font-semibold text-stone-500 dark:text-stone-500 uppercase tracking-wider mb-4 pb-3 border-b border-stone-100 dark:border-stone-800">
            中文（简体）
          </h3>
          <div className="space-y-3 min-h-[400px]">
            {utterances.map((u) => (
              <div key={u.id} className="animate-fade-in-up">
                <p className="text-sm text-stone-900 dark:text-stone-100 leading-relaxed">{u.chineseText}</p>
              </div>
            ))}
            {currentPartial && (
              <p className="text-sm text-stone-600 dark:text-stone-400 italic leading-relaxed">
                {currentPartial}
                <span className="inline-block w-0.5 h-4 bg-accent-500 ml-0.5 animate-blink-cursor align-middle" />
              </p>
            )}
            {utterances.length === 0 && !currentPartial && !isEnded && (
              <p className="text-sm text-stone-300 dark:text-stone-700 italic">开始说话...</p>
            )}
          </div>
        </div>

        {/* English */}
        <div className="card p-5 lg:translate-y-2">
          <h3 className="text-xs font-semibold text-stone-500 dark:text-stone-500 uppercase tracking-wider mb-4 pb-3 border-b border-stone-100 dark:border-stone-800">
            English (US)
          </h3>
          <div className="space-y-3 min-h-[400px]">
            {utterances.map((u) => (
              <div key={`en-${u.id}`} className="animate-fade-in-up" style={{ animationDelay: '80ms' }}>
                {u.translation ? (
                  <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">{u.translation.englishText}</p>
                ) : (
                  <div className="flex items-center gap-2 text-stone-300 dark:text-stone-600">
                    <Icon name="spinner" className="w-3 h-3" strokeWidth={4} />
                    <span className="text-xs">翻译中...</span>
                  </div>
                )}
              </div>
            ))}
            {utterances.length === 0 && !currentPartial && !isEnded && (
              <p className="text-sm text-stone-300 dark:text-stone-700 italic">Waiting for speech...</p>
            )}
          </div>
        </div>
      </div>

      {/* Ended: 摘要信息 */}
      {isEnded && utterances.length > 0 && (
        <div className="mt-6 card p-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            {[
              { label: '识别句数', value: utterances.length },
              { label: '时长', value: formatDuration(durationMs) },
              { label: '中文字数', value: utterances.reduce((c, u) => c + u.chineseText.length, 0) },
              { label: '翻译句数', value: utterances.filter((u) => u.translation).length },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="font-mono text-xl font-semibold text-stone-900 dark:text-stone-100">{stat.value}</div>
                <div className="text-xs text-stone-500 dark:text-stone-500 mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
