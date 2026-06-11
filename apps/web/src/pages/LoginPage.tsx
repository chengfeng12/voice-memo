import { useState, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'
import Icon from '../components/icons/Icon'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login, isLoading } = useAuthStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!email || !password) { setError('请填写邮箱和密码'); return }
    try {
      await login({ email, password, rememberMe })
      navigate('/')
    } catch {
      setError('邮箱或密码错误')
    }
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-stone-900 dark:text-stone-100 mb-1 tracking-tight">登录</h2>
      <p className="text-sm text-stone-500 dark:text-stone-400 mb-6">欢迎回来，继续语音识别</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 text-sm px-4 py-2.5 rounded-xl animate-fade-in">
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
            autoComplete="email"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">密码</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              className="input-field pr-10"
              placeholder="输入密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:text-stone-500 dark:hover:text-stone-300 transition-colors"
            >
              <Icon name={showPassword ? 'eye-slash' : 'eye'} className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-stone-300 text-accent-600 focus:ring-accent-500/50 dark:border-stone-700 dark:bg-stone-800"
            />
            <span className="text-sm text-stone-600 dark:text-stone-400">记住我</span>
          </label>
          <Link to="/forgot-password" className="text-xs text-stone-400 hover:text-accent-600 dark:hover:text-accent-400 transition-colors">
            忘记密码？
          </Link>
        </div>

        <button type="submit" disabled={isLoading} className="btn-primary w-full">
          {isLoading ? '登录中...' : '登录'}
        </button>
      </form>

      <p className="mt-6 text-sm text-center text-stone-500 dark:text-stone-400">
        还没有账号？{' '}
        <Link to="/register" className="text-accent-600 hover:text-accent-700 dark:text-accent-400 font-medium transition-colors">
          立即注册
        </Link>
      </p>
    </div>
  )
}
