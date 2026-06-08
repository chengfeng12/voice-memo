import { useState, FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { authService } from '../services/authService'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!email) { setError('请输入邮箱'); return }
    setLoading(true)
    setError('')
    try {
      await authService.forgotPassword(email)
      setSent(true)
    } catch {
      setError('发送失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <div className="text-center">
        <div className="w-12 h-12 rounded-full bg-accent-100 dark:bg-accent-900/40 flex items-center justify-center mx-auto mb-4">
          <svg className="w-6 h-6 text-accent-600 dark:text-accent-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-stone-900 dark:text-stone-100 mb-2 tracking-tight">邮件已发送</h2>
        <p className="text-sm text-stone-500 dark:text-stone-400 mb-6 max-w-[36ch] mx-auto">
          如果该邮箱已注册，重置链接已发送至收件箱（有效期 15 分钟）
        </p>
        <Link to="/login" className="text-accent-600 hover:text-accent-700 dark:text-accent-400 font-medium text-sm transition-colors">
          返回登录
        </Link>
      </div>
    )
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-stone-900 dark:text-stone-100 mb-1 tracking-tight">忘记密码</h2>
      <p className="text-sm text-stone-500 dark:text-stone-400 mb-6">输入注册邮箱，我们将发送密码重置链接</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 text-sm px-4 py-2.5 rounded-xl">{error}</div>
        )}

        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">注册邮箱</label>
          <input
            type="email"
            className="input-field"
            placeholder="user@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? '发送中...' : '发送重置链接'}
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
