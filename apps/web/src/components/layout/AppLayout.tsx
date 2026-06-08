import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'
import { useState, useRef, useEffect } from 'react'

const navItems = [
  { path: '/', label: '识别' },
  { path: '/history', label: '历史' },
]

export default function AppLayout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const toggleDark = () => {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
    localStorage.setItem('theme', next ? 'dark' : 'light')
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 dark:bg-stone-950">
      {/* 顶部导航 — 64px */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-stone-950/80 backdrop-blur-md border-b border-stone-200/60 dark:border-stone-800/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* 左侧：Logo + 导航 */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5 font-semibold text-lg text-stone-900 dark:text-stone-100 tracking-tight">
              <span className="w-7 h-7 rounded-lg bg-accent-600 flex items-center justify-center text-white text-xs">V</span>
              VoiceMemo
            </Link>

            <nav className="hidden sm:flex items-center gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`relative px-3 py-1.5 text-sm font-medium rounded-full transition-all duration-150 ${
                    isActive(item.path)
                      ? 'text-accent-700 dark:text-accent-400'
                      : 'text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200'
                  }`}
                >
                  {item.label}
                  {isActive(item.path) && (
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-0.5 rounded-full bg-accent-600 dark:bg-accent-500" />
                  )}
                </Link>
              ))}
            </nav>
          </div>

          {/* 右侧：暗色切换 + 用户菜单 */}
          <div className="flex items-center gap-2">
            {/* Dark mode toggle */}
            <button
              onClick={toggleDark}
              className="w-8 h-8 flex items-center justify-center rounded-full text-stone-400 hover:text-stone-600 dark:text-stone-500 dark:hover:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-all duration-150"
              aria-label="切换暗色模式"
            >
              {dark ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>

            {/* 用户菜单 */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 transition-all duration-150"
              >
                <div className="w-7 h-7 rounded-full bg-accent-100 dark:bg-accent-900/40 flex items-center justify-center text-accent-700 dark:text-accent-400 font-medium text-xs">
                  {user?.nickname?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <span className="hidden sm:inline text-sm font-medium text-stone-700 dark:text-stone-300">
                  {user?.nickname || user?.email?.split('@')[0]}
                </span>
                <svg
                  className={`w-4 h-4 text-stone-400 transition-transform duration-150 ${menuOpen ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-stone-900 rounded-xl border border-stone-200/70 dark:border-stone-800 shadow-lg shadow-stone-200/20 dark:shadow-stone-950/50 py-1 z-50 animate-scale-in origin-top-right">
                  <div className="px-4 py-2.5 border-b border-stone-100 dark:border-stone-800">
                    <div className="text-sm font-medium text-stone-900 dark:text-stone-100">{user?.nickname || user?.email}</div>
                    <div className="text-xs text-stone-500 dark:text-stone-400 truncate">{user?.email}</div>
                  </div>
                  <button
                    onClick={() => { navigate('/profile'); setMenuOpen(false) }}
                    className="w-full text-left px-4 py-2.5 text-sm text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors"
                  >
                    个人资料
                  </button>
                  <button
                    onClick={() => { navigate('/'); setMenuOpen(false) }}
                    className="w-full text-left px-4 py-2.5 text-sm text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors"
                  >
                    修改密码
                  </button>
                  <div className="border-t border-stone-100 dark:border-stone-800 my-1" />
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2.5 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                  >
                    退出登录
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="flex-1 min-h-[calc(100dvh-64px)]">
        <Outlet />
      </main>
    </div>
  )
}
