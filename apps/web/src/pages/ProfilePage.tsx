import { useState, useEffect } from 'react'
import { authService } from '../services/authService'
import { useAuthStore } from '../stores/authStore'
import type { UserProfile } from '@voice-memo/shared'

export default function ProfilePage() {
  const { user, setUser } = useAuthStore()
  const [nickname, setNickname] = useState(user?.nickname || '')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error'>('success')

  useEffect(() => {
    authService.getProfile().then(setUser).catch(() => {})
  }, [setUser])

  const handleSave = async () => {
    if (nickname.length < 2) { showMessage('昵称至少 2 个字符', 'error'); return }
    setSaving(true)
    try {
      const updated = await authService.updateProfile({ nickname })
      setUser(updated as UserProfile)
      showMessage('保存成功', 'success')
    } catch {
      showMessage('保存失败', 'error')
    } finally {
      setSaving(false)
    }
  }

  const showMessage = (msg: string, type: 'success' | 'error') => {
    setMessage(msg)
    setMessageType(type)
    setTimeout(() => setMessage(''), 2500)
  }

  return (
    <div className="page-container py-8">
      <h1 className="text-2xl font-semibold text-stone-900 dark:text-stone-100 tracking-tight mb-8">
        个人资料
      </h1>

      {/* 两栏布局 */}
      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8">
        {/* 左侧：头像 + 信息 */}
        <div className="card p-8 flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full bg-accent-100 dark:bg-accent-900/40 flex items-center justify-center text-accent-700 dark:text-accent-400 text-3xl font-semibold mb-4">
            {user?.nickname?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100">
            {user?.nickname || '未设置昵称'}
          </h2>
          <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">{user?.email}</p>

          {user?.createdAt && (
            <p className="text-xs text-stone-400 dark:text-stone-500 mt-6 pt-6 border-t border-stone-100 dark:border-stone-800 w-full">
              注册于 {new Date(user.createdAt).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          )}
        </div>

        {/* 右侧：编辑表单 */}
        <div className="card p-8 space-y-5">
          <div>
            <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
              昵称
            </label>
            <input
              type="text"
              className="input-field"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="输入昵称（2-20 字符）"
            />
            <p className="text-xs text-stone-400 dark:text-stone-500 mt-1.5">
              设置后可在顶部导航和个人资料中展示
            </p>
          </div>

          {/* 反馈消息 */}
          {message && (
            <div
              className={`text-sm px-4 py-2.5 rounded-xl animate-fade-in ${
                messageType === 'success'
                  ? 'bg-accent-50 dark:bg-accent-950/30 text-accent-700 dark:text-accent-400'
                  : 'bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400'
              }`}
            >
              {message}
            </div>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? '保存中...' : '保存修改'}
            </button>
            <button
              onClick={() => setNickname(user?.nickname || '')}
              className="btn-secondary text-sm"
            >
              取消
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
