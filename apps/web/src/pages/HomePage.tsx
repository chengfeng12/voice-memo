import { useState } from 'react'
import { Link } from 'react-router-dom'
import { sessionService } from '../services/sessionService'
import { useRecognitionStore } from '../stores/recognitionStore'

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
    reset,
  } = useRecognitionStore()
  const [isStarting, setIsStarting] = useState(false)

  const handleStart = async () => {
    setIsStarting(true)
    try {
      const session = await sessionService.create({ sourceLang: 'zh-CN', targetLang: 'en-US' })
      startSession(session.id)
      setStatus('recording')
    } catch {
      alert('创建会话失败，请稍后重试')
    } finally {
      setIsStarting(false)
    }
  }

  const handlePause = () => {
    setStatus(status === 'paused' ? 'recording' : 'paused')
  }

  const handleStop = () => {
    setStatus('ended')
  }

  const handleNewSession = () => {
    reset()
  }

  // ===== Idle State =====
  if (status === 'idle') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100dvh-64px)] px-4 text-center">
        {/* 大圆麦克风按钮 */}
        <div className="relative mb-10">
          {/* Outer pulse ring */}
          <div className="absolute inset-0 w-28 h-28 rounded-full bg-accent-200/40 dark:bg-accent-900/20 animate-pulse-recording" />
          <button
            onClick={handleStart}
            disabled={isStarting}
            className="relative w-28 h-28 rounded-full bg-accent-600 hover:bg-accent-700
                       text-white flex items-center justify-center
                       shadow-lg shadow-accent-500/20
                       active:scale-95 transition-all duration-200
                       disabled:opacity-50 disabled:active:scale-100"
          >
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
            </svg>
          </button>
        </div>

        <h2 className="text-2xl font-semibold text-stone-900 dark:text-stone-100 tracking-tight mb-2">
          点击麦克风开始识别
        </h2>
        <p className="text-stone-500 dark:text-stone-400 text-sm max-w-[40ch]">
          说的每一句话，即刻变成中英双语文字
        </p>
      </div>
    )
  }

  // ===== Active / Ended State =====
  const isActive = status === 'recording' || status === 'paused'
  const isEnded = status === 'ended'

  return (
    <div className="page-container py-6">
      {/* 顶部控制栏 */}
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          {/* 状态指示灯 */}
          <div className={
            status === 'recording' ? 'status-dot-recording' :
            status === 'paused' ? 'status-dot-paused' :
            'status-dot-stopped'
          } />

          <span className="text-sm font-medium text-stone-700 dark:text-stone-300">
            {status === 'recording' ? '识别中' : status === 'paused' ? '已暂停' : '已结束'}
          </span>

          {/* 计时器 — mono font */}
          <span className="font-mono text-sm text-stone-500 dark:text-stone-400 tabular-nums">
            {formatDuration(durationMs)}
          </span>

          {isActive && currentPartial && (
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
                {status === 'paused' ? (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25v13.5m-7.5-13.5v13.5" />
                  </svg>
                )}
                {status === 'paused' ? '继续' : '暂停'}
              </button>
              <button onClick={handleStop} className="btn-danger text-sm">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 7.5A2.25 2.25 0 017.5 5.25h9a2.25 2.25 0 012.25 2.25v9a2.25 2.25 0 01-2.25 2.25h-9a2.25 2.25 0 01-2.25-2.25v-9z" />
                </svg>
                停止
              </button>
            </>
          )}
        </div>
      </div>

      {/* 双语对照区 — 适度偏移（左侧中文，右侧英文） */}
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
            {utterances.length === 0 && !currentPartial && (
              <p className="text-sm text-stone-300 dark:text-stone-700 italic">开始说话...</p>
            )}
          </div>
        </div>

        {/* English — 略偏右的视觉偏移 */}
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
                    <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    <span className="text-xs">翻译中...</span>
                  </div>
                )}
              </div>
            ))}
            {utterances.length === 0 && !currentPartial && (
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
