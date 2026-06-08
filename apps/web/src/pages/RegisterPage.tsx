import { useState, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { register, isLoading } = useAuthStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const passwordStrength = (() => {
    if (!password) return { level: 0, label: '', color: '' }
    const hasLetter = /[a-zA-Z]/.test(password)
    const hasDigit = /\d/.test(password)
    const hasSpecial = /[^a-zA-Z0-9]/.test(password)
    const longEnough = password.length >= 8

    if (longEnough && hasLetter && hasDigit && hasSpecial) return { level: 3, label: '强', color: 'bg-green-500' }
    if (longEnough && hasLetter && hasDigit) return { level: 2, label: '中', color: 'bg-yellow-500' }
    if (password.length >= 4) return { level: 1, label: '弱', color: 'bg-red-400' }
    return { level: 0, label: '', color: '' }
  })()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (!email || !password) {
      setError('请填写邮箱和密码')
      return
    }
    if (password !== confirmPassword) {
      setError('两次密码不一致')
      return
    }
    if (password.length < 8) {
      setError('密码至少 8 位')
      return
    }
    if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
      setError('密码必须包含字母和数字')
      return
    }

    try {
      await register({ email, password })
      navigate('/')
    } catch {
      setError('该邮箱已被注册')
    }
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-gray-900 mb-1">创建账号</h2>
      <p className="text-sm text-gray-500 mb-6">注册后开始使用语音识别</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-50 text-red-600 text-sm px-4 py-2.5 rounded-lg">{error}</div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">📧 邮箱</label>
          <input
            type="email"
            className="input-field"
            placeholder="user@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">🔒 密码</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              className="input-field pr-10"
              placeholder="输入密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? '🙈' : '👁'}
            </button>
          </div>
          {password && (
            <div className="mt-2">
              <div className="flex gap-1 mb-1">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={`h-1.5 flex-1 rounded-full ${
                      i <= passwordStrength.level ? passwordStrength.color : 'bg-gray-200'
                    }`}
                  />
                ))}
              </div>
              {passwordStrength.label && (
                <span className="text-xs" style={{ color: passwordStrength.color === 'bg-green-500' ? '#22c55e' : passwordStrength.color === 'bg-yellow-500' ? '#eab308' : '#f87171' }}>
                  {passwordStrength.label}
                </span>
              )}
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">🔒 确认密码</label>
          <input
            type="password"
            className={`input-field ${confirmPassword && password !== confirmPassword ? 'border-red-400 focus:ring-red-400' : ''}`}
            placeholder="再次输入密码"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          {confirmPassword && password !== confirmPassword && (
            <p className="text-xs text-red-500 mt-1">两次密码不一致</p>
          )}
        </div>

        <p className="text-xs text-gray-400">
          密码要求：至少 8 位，包含字母和数字
        </p>

        <button type="submit" disabled={isLoading} className="btn-primary w-full">
          {isLoading ? '注册中...' : '注 册'}
        </button>
      </form>

      <p className="mt-6 text-sm text-center text-gray-500">
        已有账号？{' '}
        <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">
          去登录
        </Link>
      </p>
    </div>
  )
}
