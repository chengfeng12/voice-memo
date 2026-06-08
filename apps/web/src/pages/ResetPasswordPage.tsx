import { useState, FormEvent } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { authService } from '../services/authService'

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get('token') || ''

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!token) { setError('重置链接无效'); return }
    if (password !== confirmPassword) { setError('两次密码不一致'); return }
    if (password.length < 8) { setError('密码至少 8 位'); return }
    setLoading(true)
    try {
      await authService.resetPassword(token, password)
      setSuccess(true)
    } catch {
      setError('重置链接已过期或无效，请重新申请')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="text-center">
        <div className="w-12 h-12 rounded-full bg-accent-100 dark:bg-accent-900/40 flex items-center justify-center mx-auto mb-4">
          <svg className="w-6 h-6 text-accent-600 dark:text-accent-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-stone-900 dark:text-stone-100 mb-2 tracking-tight">密码重置成功</h2>
        <p className="text-sm text-stone-500 dark:text-stone-400 mb-6">请使用新密码登录</p>
        <button onClick={() => navigate('/login')} className="btn-primary">去登录</button>
      </div>
    )
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-stone-900 dark:text-stone-100 mb-1 tracking-tight">设置新密码</h2>
      <p className="text-sm text-stone-500 dark:text-stone-400 mb-6">请输入你的新密码</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 text-sm px-4 py-2.5 rounded-xl">{error}</div>
        )}

        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">新密码</label>
          <input
            type="password"
            className="input-field"
            placeholder="输入新密码（至少 8 位）"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">确认新密码</label>
          <input
            type="password"
            className="input-field"
            placeholder="再次输入新密码"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? '重置中...' : '重置密码'}
        </button>
      </form>

      <p className="mt-4 text-center">
        <Link to="/login" className="text-sm text-accent-600 hover:text-accent-700 dark:text-accent-400 transition-colors">
          返回登录
        </Link>
      </p>
    </div>
  )
}
