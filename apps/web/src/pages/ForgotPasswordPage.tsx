import { useState, FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { authService } from '../../services/authService'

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
        <div className="text-4xl mb-4">📧</div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">邮件已发送</h2>
        <p className="text-sm text-gray-500 mb-6">
          如果该邮箱已注册，重置链接已发送，请检查收件箱（有效期 15 分钟）
        </p>
        <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium text-sm">
          返回登录
        </Link>
      </div>
    )
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-gray-900 mb-1">忘记密码</h2>
      <p className="text-sm text-gray-500 mb-6">输入注册邮箱，我们将发送密码重置链接</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="bg-red-50 text-red-600 text-sm px-4 py-2.5 rounded-lg">{error}</div>}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">📧 注册邮箱</label>
          <input type="email" className="input-field" placeholder="user@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? '发送中...' : '发送重置链接'}
        </button>
      </form>
      <p className="mt-4 text-center">
        <Link to="/login" className="text-sm text-primary-600 hover:text-primary-700">返回登录</Link>
      </p>
    </div>
  )
}
