import { useState, useEffect, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { sessionService } from '../services/sessionService'
import type { SessionItem } from '@voice-memo/shared'

export default function HistoryPage() {
  const [sessions, setSessions] = useState<SessionItem[]>([])
  const [loading, setLoading] = useState(true)
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [searchKeyword, setSearchKeyword] = useState('')
  const mountedRef = useRef(false)

  const loadSessions = useCallback(async (p: number, kw: string) => {
    setLoading(true)
    try {
      const res = await sessionService.list({ page: p, pageSize: 20, keyword: kw || undefined })
      setSessions(res.items)
      setTotalPages(res.pagination.totalPages)
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // StrictMode 去重：跳过第一次 mount（第二次才是真正的 mount）
    if (!mountedRef.current) {
      mountedRef.current = true
      return
    }
    loadSessions(page, searchKeyword)
  }, [page, searchKeyword, loadSessions])

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr)
    return d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }) +
      ' ' + d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  }

  const formatDuration = (ms: number) => {
    const m = Math.floor(ms / 60000)
    if (m < 1) return '< 1 分钟'
    return `${m} 分钟`
  }

  const handleSearch = () => {
    if (page === 1 && searchKeyword === keyword) {
      // 同一搜索条件，强制刷新
      loadSessions(1, keyword)
    } else {
      setPage(1)
      setSearchKeyword(keyword)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('删除后不可恢复，确定删除吗？')) return
    await sessionService.delete(id)
    loadSessions(page, searchKeyword)
  }

  const statusLabel = (s: string) => {
    switch (s) {
      case 'ended': return { label: '已完成', cls: 'text-stone-500 dark:text-stone-400 bg-stone-100 dark:bg-stone-800' }
      case 'active': return { label: '进行中', cls: 'text-accent-700 dark:text-accent-400 bg-accent-50 dark:bg-accent-950/40' }
      case 'paused': return { label: '已暂停', cls: 'text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40' }
      default: return { label: s, cls: 'text-stone-500 bg-stone-100' }
    }
  }

  return (
    <div className="page-container py-8">
      {/* 页头 + 搜索 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <h1 className="text-2xl font-semibold text-stone-900 dark:text-stone-100 tracking-tight">历史记录</h1>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64 sm:flex-initial">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            <input
              type="text"
              placeholder="搜索历史记录..."
              className="input-field pl-9 !w-64"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <button onClick={handleSearch} className="btn-secondary text-sm shrink-0">搜索</button>
        </div>
      </div>

      {/* 加载态 */}
      {loading && (
        <div className="text-center py-20">
          <div className="inline-flex items-center gap-2 text-stone-400 dark:text-stone-500 text-sm">
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            加载中...
          </div>
        </div>
      )}

      {/* 空状态 */}
      {!loading && sessions.length === 0 && (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center mx-auto mb-4">
            <svg className="w-7 h-7 text-stone-400 dark:text-stone-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-stone-500 dark:text-stone-400 mb-4">暂无识别记录</p>
          <Link to="/" className="btn-primary text-sm">开始第一次语音识别</Link>
        </div>
      )}

      {/* 卡片列表 — 不等高布局 */}
      {!loading && sessions.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sessions.map((s, idx) => {
              const st = statusLabel(s.status)
              // Alternating card sizes for visual variance
              const isLarge = idx % 5 === 0
              return (
                <div key={s.id} className={`card-hover p-4 flex flex-col ${isLarge ? 'sm:col-span-2 lg:col-span-1 lg:row-span-2' : ''}`}>
                  <div className="flex items-start justify-between mb-3">
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${st.cls}`}>
                      {st.label}
                    </span>
                    <button
                      onClick={() => handleDelete(s.id)}
                      className="text-stone-300 hover:text-rose-500 dark:text-stone-600 dark:hover:text-rose-400 transition-colors p-0.5"
                      title="删除"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                      </svg>
                    </button>
                  </div>

                  <Link to={`/history/${s.id}`} className="flex-1">
                    <h3 className="font-medium text-stone-900 dark:text-stone-100 mb-1.5 leading-snug line-clamp-2">
                      {s.title || '未命名会话'}
                    </h3>
                    <div className="flex items-center gap-3 text-xs text-stone-500 dark:text-stone-500 mb-2">
                      <span className="font-mono">{s.sentenceCount} 句</span>
                      <span className="w-0.5 h-0.5 rounded-full bg-stone-300 dark:bg-stone-700" />
                      <span>{formatDuration(s.durationMs)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-stone-400 dark:text-stone-500 bg-stone-100 dark:bg-stone-800 px-1.5 py-0.5 rounded font-mono">
                        {s.sourceLang} → {s.targetLang}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-400 dark:text-stone-500 mt-2">{formatDate(s.createdAt)}</p>
                  </Link>
                </div>
              )
            })}
          </div>

          {/* 分页 */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-8">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="btn-secondary text-sm disabled:opacity-30"
              >
                上一页
              </button>
              <span className="text-sm text-stone-500 dark:text-stone-400 font-mono tabular-nums">
                {page} / {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
                className="btn-secondary text-sm disabled:opacity-30"
              >
                下一页
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
