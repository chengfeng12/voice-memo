import { useState } from 'react'
import { sessionService } from '../../services/sessionService'
import { useRecognitionStore } from '../../stores/recognitionStore'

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

  if (status === 'idle') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="animate-pulse-recording inline-flex">
          <button
            onClick={handleStart}
            disabled={isStarting}
            className="w-32 h-32 rounded-full bg-primary-600 text-white text-5xl shadow-lg hover:bg-primary-700 transition-all disabled:opacity-50"
          >
            🎤
          </button>
        </div>
        <h2 className="mt-8 text-2xl font-semibold text-gray-900">点击麦克风开始识别</h2>
        <p className="mt-2 text-gray-500">说的每一句话，即刻变成中英双语文字</p>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-4">
      {/* 控制栏 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${status === 'recording' ? 'bg-red-500 animate-pulse' : status === 'paused' ? 'bg-yellow-500' : 'bg-gray-400'}`} />
          <span className="text-sm font-medium text-gray-700">
            {status === 'recording' ? '🎤 识别中' : status === 'paused' ? '⏸ 已暂停' : '✅ 已结束'}
          </span>
          <span className="text-sm text-gray-400 tabular-nums">{formatDuration(durationMs)}</span>
        </div>

        <div className="flex items-center gap-2">
          {status === 'ended' ? (
            <button onClick={handleNewSession} className="btn-primary text-sm">
              开始新会话
            </button>
          ) : (
            <>
              <button onClick={handlePause} className="btn-secondary text-sm">
                {status === 'paused' ? '▶ 继续' : '⏸ 暂停'}
              </button>
              <button onClick={handleStop} className="btn-danger text-sm">
                ⏹ 停止
              </button>
            </>
          )}
        </div>
      </div>

      {/* 双语对照区 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 中文 */}
        <div className="card p-4">
          <h3 className="text-sm font-semibold text-gray-500 mb-3 pb-2 border-b border-gray-100">
            中文（简体）
          </h3>
          <div className="space-y-2 min-h-[400px]">
            {utterances.map((u) => (
              <div key={u.id} className="animate-fade-in">
                <p className="text-sm text-gray-900">{u.chineseText}</p>
              </div>
            ))}
            {currentPartial && (
              <p className="text-sm text-gray-400 italic">{currentPartial}<span className="inline-block w-1 h-4 bg-gray-400 ml-0.5 animate-pulse align-middle" /></p>
            )}
            {utterances.length === 0 && !currentPartial && (
              <p className="text-sm text-gray-300 italic">开始说话...</p>
            )}
          </div>
        </div>

        {/* 英文 */}
        <div className="card p-4">
          <h3 className="text-sm font-semibold text-gray-500 mb-3 pb-2 border-b border-gray-100">
            English (US)
          </h3>
          <div className="space-y-2 min-h-[400px]">
            {utterances.map((u) => (
              <div key={`en-${u.id}`} className="animate-fade-in">
                {u.translation ? (
                  <p className="text-sm text-gray-700">{u.translation.englishText}</p>
                ) : (
                  <p className="text-sm text-gray-300 animate-breath">⏳ 翻译中...</p>
                )}
              </div>
            ))}
            {utterances.length === 0 && !currentPartial && (
              <p className="text-sm text-gray-300 italic">Waiting for speech...</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
