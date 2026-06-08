import { useState, useEffect } from 'react'
import { authService } from '../../services/authService'
import { useAuthStore } from '../../stores/authStore'
import type { UserProfile } from '@voice-memo/shared'

export default function ProfilePage() {
  const { user, setUser } = useAuthStore()
  const [nickname, setNickname] = useState(user?.nickname || '')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    authService.getProfile().then(setUser).catch(() => {})
  }, [setUser])

  const handleSave = async () => {
    if (nickname.length < 2) { setMessage('昵称至少 2 个字符'); return }
    setSaving(true)
    try {
      const updated = await authService.updateProfile({ nickname })
      setUser(updated as UserProfile)
      setMessage('保存成功')
      setTimeout(() => setMessage(''), 2000)
    } catch {
      setMessage('保存失败')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="text-xl font-semibold text-gray-900 mb-6">👤 个人资料</h1>

      <div className="card p-6 space-y-6">
        {/* 头像 */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-2xl font-medium">
            {user?.nickname?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div>
            <p className="font-medium text-gray-900">{user?.nickname}</p>
            <p className="text-sm text-gray-500">{user?.email}</p>
          </div>
        </div>

        {/* 昵称 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">昵称</label>
          <input
            type="text"
            className="input-field"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="输入昵称（2-20 字符）"
          />
        </div>

        {message && (
          <div className={`text-sm px-4 py-2 rounded-lg ${message.includes('失败') ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
            {message}
          </div>
        )}

        <button onClick={handleSave} disabled={saving} className="btn-primary">
          {saving ? '保存中...' : '保存修改'}
        </button>

        <hr className="border-gray-100" />

        {/* 注册时间 */}
        <p className="text-sm text-gray-400">
          注册时间：{user?.createdAt ? new Date(user.createdAt).toLocaleDateString('zh-CN') : '-'}
        </p>
      </div>
    </div>
  )
}
