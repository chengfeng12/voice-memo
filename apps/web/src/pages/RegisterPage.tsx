import { useState, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { register, isLoading } = useAuthStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const passwordStrength = (() => {
    if (!password) return { level: 0, label: '' }
    const hasLetter = /[a-zA-Z]/.test(password)
    const hasDigit = /\d/.test(password)
    const hasSpecial = /[^a-zA-Z0-9]/.test(password)
    const longEnough = password.length >= 8
    if (longEnough && hasLetter && hasDigit && hasSpecial) return { level: 3, label: '强' }
    if (longEnough && hasLetter && hasDigit) return { level: 2, label: '中' }
    if (password.length >= 4) return { level: 1, label: '弱' }
    return { level: 0, label: '' }
  })()

  const barColor = (i: number) => {
    if (passwordStrength.level === 0) return 'bg-stone-200 dark:bg-stone-800'
    if (i > passwordStrength.level) return 'bg-stone-200 dark:bg-stone-800'
    if (passwordStrength.level === 3) return 'bg-accent-500'
    if (passwordStrength.level === 2) return 'bg-accent-400'
    return 'bg-rose-400'
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!email || !password) { setError('请填写邮箱和密码'); return }
    if (password !== confirmPassword) { setError('两次密码不一致'); return }
    if (password.length < 8) { setError('密码至少 8 位'); return }
    if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) { setError('密码必须包含字母和数字'); return }
    try {
      await register({ email, password })
      navigate('/')
    } catch {
      setError('该邮箱已被注册')
    }
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-stone-900 dark:text-stone-100 mb-1 tracking-tight">创建账号</h2>
      <p className="text-sm text-stone-500 dark:text-stone-400 mb-6">注册后即可使用语音识别</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 text-sm px-4 py-2.5 rounded-xl">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">邮箱</label>
          <input
            type="email"
            className="input-field"
            placeholder="user@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">密码</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              className="input-field pr-10"
              placeholder="输入密码（至少 8 位，含字母和数字）"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:text-stone-500 dark:hover:text-stone-300 transition-colors"
            >
              {showPassword ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              )}
            </button>
          </div>

          {/* 密码强度指示器 — 3 段 accent 色 */}
          {password && (
            <div className="mt-2 flex items-center gap-1.5">
              {[1, 2, 3].map((i) => (
                <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${barColor(i)}`} />
              ))}
              {passwordStrength.label && (
                <span className={`text-xs font-medium ml-1 ${
                  passwordStrength.level === 3 ? 'text-accent-600 dark:text-accent-400' :
                  passwordStrength.level === 2 ? 'text-accent-500 dark:text-accent-400' :
                  'text-rose-500 dark:text-rose-400'
                }`}>
                  {passwordStrength.label}
                </span>
              )}
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">确认密码</label>
          <input
            type="password"
            className={`input-field ${confirmPassword && password !== confirmPassword ? '!border-rose-400 !focus:ring-rose-400/50 dark:!border-rose-700' : ''}`}
            placeholder="再次输入密码"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          {confirmPassword && password !== confirmPassword && (
            <p className="text-xs text-rose-500 dark:text-rose-400 mt-1">两次密码不一致</p>
          )}
        </div>

        <p className="text-xs text-stone-400 dark:text-stone-500">
          至少 8 位，需包含字母和数字
        </p>

        <button type="submit" disabled={isLoading} className="btn-primary w-full">
          {isLoading ? '注册中...' : '注册'}
        </button>
      </form>

      <p className="mt-6 text-sm text-center text-stone-500 dark:text-stone-400">
        已有账号？{' '}
        <Link to="/login" className="text-accent-600 hover:text-accent-700 dark:text-accent-400 font-medium transition-colors">
          去登录
        </Link>
      </p>
    </div>
  )
}
