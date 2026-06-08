import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { sessionService } from '../../services/sessionService'
import type { SessionItem } from '@voice-memo/shared'

export default function HistoryPage() {
  const [sessions, setSessions] = useState<SessionItem[]>([])
  const [loading, setLoading] = useState(true)
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const loadSessions = async () => {
    setLoading(true)
    try {
      const res = await sessionService.list({ page, pageSize: 20, keyword: keyword || undefined })
      setSessions(res.items)
      setTotalPages(res.pagination.totalPages)
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadSessions() }, [page])

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr)
    return d.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' }) +
      ' ' + d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  }

  const formatDuration = (ms: number) => {
    const m = Math.floor(ms / 60000)
    if (m < 1) return '不足 1 分钟'
    return `${m} 分钟`
  }

  const handleSearch = () => {
    setPage(1)
    loadSessions()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('⚠️ 删除后不可恢复，确定删除吗？')) return
    await sessionService.delete(id)
    loadSessions()
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-gray-900">📂 历史记录</h1>
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="搜索历史记录..."
            className="input-field w-64"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button onClick={handleSearch} className="btn-secondary text-sm">搜索</button>
        </div>
      </div>

      {loading ? (
        <div className="text-center text-gray-400 py-20">加载中...</div>
      ) : sessions.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-400 mb-4">暂无识别记录</p>
          <Link to="/" className="btn-primary text-sm">开始你的第一次语音识别</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((s) => (
            <div key={s.id} className="card p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <Link to={`/history/${s.id}`} className="flex-1">
                  <h3 className="font-medium text-gray-900 mb-1">
                    📝 {s.title || '未命名会话'}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {s.sentenceCount} 句 · {formatDuration(s.durationMs)} · {formatDate(s.createdAt)}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {s.sourceLang} → {s.targetLang} · {s.status === 'ended' ? '已完成' : s.status === 'active' ? '进行中' : '已暂停'}
                  </p>
                </Link>
                <button
                  onClick={() => handleDelete(s.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors p-1"
                  title="删除"
                >
                  🗑
                </button>
              </div>
            </div>
          ))}

          {/* 分页 */}
          <div className="flex items-center justify-center gap-2 pt-4">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="btn-secondary text-sm disabled:opacity-30"
            >
              上一页
            </button>
            <span className="text-sm text-gray-500">{page} / {totalPages}</span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="btn-secondary text-sm disabled:opacity-30"
            >
              下一页
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
