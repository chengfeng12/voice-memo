import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { sessionService } from '../../services/sessionService'
import type { SessionDetail, UtteranceItem } from '@voice-memo/shared'

export default function SessionDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [session, setSession] = useState<SessionDetail | null>(null)
  const [utterances, setUtterances] = useState<UtteranceItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    sessionService.detail(id).then((data) => {
      setSession(data.session)
      setUtterances(data.utterances as UtteranceItem[])
    }).finally(() => setLoading(false))
  }, [id])

  const handleExport = async (fmt: 'txt' | 'md' | 'bilingual') => {
    if (!id) return
    try {
      const blob = await sessionService.export(id, fmt)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${session?.title || 'session'}_${new Date().toISOString().slice(0, 10)}.${fmt}`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      alert('导出失败')
    }
  }

  if (loading) return <div className="text-center text-gray-400 py-20">加载中...</div>
  if (!session) return <div className="text-center text-gray-400 py-20">会话不存在</div>

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link to="/history" className="text-sm text-primary-600 hover:text-primary-700 mb-2 inline-block">← 返回历史</Link>
          <h1 className="text-xl font-semibold text-gray-900">{session.title || '未命名会话'}</h1>
          <p className="text-sm text-gray-500">{session.sentenceCount} 句 · {new Date(session.createdAt).toLocaleString('zh-CN')}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => handleExport('txt')} className="btn-secondary text-xs">导出 TXT</button>
          <button onClick={() => handleExport('md')} className="btn-secondary text-xs">导出 MD</button>
          <button onClick={() => handleExport('bilingual')} className="btn-secondary text-xs">双语导出</button>
        </div>
      </div>

      <div className="card p-4">
        <div className="grid grid-cols-[auto_1fr_1fr] gap-3 text-sm">
          <div className="font-medium text-gray-400 pb-2 border-b">#</div>
          <div className="font-medium text-gray-400 pb-2 border-b">中文</div>
          <div className="font-medium text-gray-400 pb-2 border-b">English</div>
          {utterances.map((u) => (
            <>
              <div key={`seq-${u.id}`} className="text-gray-400 tabular-nums pt-2">{u.seq}</div>
              <div key={`zh-${u.id}`} className="text-gray-900 pt-2">{u.chineseText}</div>
              <div key={`en-${u.id}`} className="text-gray-600 pt-2">
                {u.translation?.englishText || <span className="text-gray-300">未翻译</span>}
              </div>
            </>
          ))}
        </div>
      </div>
    </div>
  )
}
