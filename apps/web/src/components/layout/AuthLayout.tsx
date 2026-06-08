import { Outlet } from 'react-router-dom'

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-blue-100 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">🎤 VoiceMemo</h1>
          <p className="text-gray-500 text-sm">实时语音识别 · 中英双语翻译</p>
        </div>
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
