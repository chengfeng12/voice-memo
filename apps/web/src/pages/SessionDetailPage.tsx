import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { sessionService } from '../services/sessionService'
import type { SessionDetail, UtteranceItem, ExportFormat } from '@voice-memo/shared'

const exportFormats: { id: ExportFormat; label: string }[] = [
  { id: 'txt', label: 'TXT' },
  { id: 'md', label: 'Markdown' },
  { id: 'bilingual', label: '双语对照' },
]

export default function SessionDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [session, setSession] = useState<SessionDetail | null>(null)
  const [utterances, setUtterances] = useState<UtteranceItem[]>([])
  const [loading, setLoading] = useState(true)
  const [exportOpen, setExportOpen] = useState(false)

  useEffect(() => {
    if (!id) return
    sessionService.detail(id).then((data) => {
      setSession(data.session)
      setUtterances(data.utterances as UtteranceItem[])
    }).finally(() => setLoading(false))
  }, [id])

  const handleExport = async (fmt: ExportFormat) => {
    if (!id) return
    try {
      const blob = await sessionService.export(id, fmt)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${session?.title || 'session'}_${new Date().toISOString().slice(0, 10)}.${fmt === 'bilingual' ? 'md' : fmt}`
      a.click()
      URL.revokeObjectURL(url)
      setExportOpen(false)
    } catch {
      alert('导出失败')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="flex items-center gap-2 text-stone-400 dark:text-stone-500 text-sm">
          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          加载中...
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center py-32 px-4 text-center">
        <p className="text-stone-500 dark:text-stone-400 mb-4">会话不存在</p>
        <Link to="/history" className="btn-secondary text-sm">返回历史记录</Link>
      </div>
    )
  }

  return (
    <div className="page-container py-8">
      {/* 页头 */}
      <div className="flex items-start justify-between mb-8 gap-4 flex-wrap">
        <div>
          <Link
            to="/history"
            className="inline-flex items-center gap-1 text-sm text-stone-400 hover:text-stone-600 dark:text-stone-500 dark:hover:text-stone-300 transition-colors mb-3"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            返回历史
          </Link>
          <h1 className="text-2xl font-semibold text-stone-900 dark:text-stone-100 tracking-tight">
            {session.title || '未命名会话'}
          </h1>
          <div className="flex items-center gap-3 mt-1.5 text-sm text-stone-500 dark:text-stone-400">
            <span>{session.sentenceCount} 句</span>
            <span className="w-0.5 h-0.5 rounded-full bg-stone-300 dark:bg-stone-700" />
            <span>{new Date(session.createdAt).toLocaleString('zh-CN')}</span>
          </div>
        </div>

        {/* 导出按钮 */}
        <div className="relative">
          <button
            onClick={() => setExportOpen(!exportOpen)}
            className="btn-secondary text-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            导出
          </button>
          {exportOpen && (
            <div className="absolute right-0 mt-2 w-36 bg-white dark:bg-stone-900 rounded-xl border border-stone-200/70 dark:border-stone-800 shadow-lg py-1 z-20 animate-scale-in origin-top-right">
              {exportFormats.map((f) => (
                <button
                  key={f.id}
                  onClick={() => handleExport(f.id)}
                  className="w-full text-left px-4 py-2 text-sm text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors"
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 无竖线表格 — 仅底部分割线 */}
      <div className="card overflow-hidden">
        <div className="divide-y divide-stone-100 dark:divide-stone-800">
          {/* 表头 */}
          <div className="grid grid-cols-[auto_1fr_1fr] gap-4 px-5 py-3 bg-stone-50/50 dark:bg-stone-800/50">
            <div className="text-xs font-medium text-stone-400 dark:text-stone-500 uppercase tracking-wider">#</div>
            <div className="text-xs font-medium text-stone-400 dark:text-stone-500 uppercase tracking-wider">中文</div>
            <div className="text-xs font-medium text-stone-400 dark:text-stone-500 uppercase tracking-wider">English</div>
          </div>

          {/* 数据行 */}
          {utterances.map((u) => (
            <div key={u.id} className="grid grid-cols-[auto_1fr_1fr] gap-4 px-5 py-3.5 hover:bg-stone-50/30 dark:hover:bg-stone-800/30 transition-colors">
              <div className="font-mono text-xs text-stone-400 dark:text-stone-600 tabular-nums pt-0.5">{u.seq}</div>
              <div className="text-sm text-stone-900 dark:text-stone-100 leading-relaxed">{u.chineseText}</div>
              <div className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                {u.translation?.englishText || (
                  <span className="text-stone-300 dark:text-stone-700 italic">未翻译</span>
                )}
              </div>
            </div>
          ))}

          {utterances.length === 0 && (
            <div className="px-5 py-12 text-center text-sm text-stone-400 dark:text-stone-500">
              此会话暂无识别内容
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
