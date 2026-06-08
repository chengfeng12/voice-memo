import { Outlet } from 'react-router-dom'

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex bg-stone-50 dark:bg-stone-950">
      {/* 左侧品牌区 — 40% */}
      <div className="hidden lg:flex lg:w-2/5 flex-col justify-center px-16 bg-stone-100 dark:bg-stone-900">
        <div className="max-w-sm">
          <div className="flex items-center gap-3 mb-8">
            <span className="w-9 h-9 rounded-lg bg-accent-600 flex items-center justify-center text-white text-sm font-semibold">
              V
            </span>
            <span className="font-semibold text-xl text-stone-900 dark:text-stone-100 tracking-tight">
              VoiceMemo
            </span>
          </div>

          <h1 className="text-3xl font-semibold text-stone-900 dark:text-stone-100 leading-tight tracking-tight">
            说的每一句话
            <br />
            <span className="text-accent-600 dark:text-accent-400">即刻</span>变成文字
          </h1>

          <p className="mt-4 text-stone-500 dark:text-stone-400 text-sm leading-relaxed max-w-[40ch]">
            实时语音识别，中英双语翻译。
            会议记录、访谈整理、灵感捕捉 — 开口即可成文。
          </p>

          {/* Feature highlights */}
          <div className="mt-10 space-y-4">
            {[
              { title: '实时转写', desc: '边说边出字，零延迟体验' },
              { title: '双语翻译', desc: '中文即刻转英文，无缝对照' },
              { title: '历史回溯', desc: '所有会话云端保存，随时导出' },
            ].map((f) => (
              <div key={f.title} className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-accent-500 mt-2 shrink-0" />
                <div>
                  <div className="text-sm font-medium text-stone-700 dark:text-stone-300">{f.title}</div>
                  <div className="text-xs text-stone-500 dark:text-stone-500">{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 右侧卡片区 — 60% */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-8">
        <div className="w-full max-w-md">
          {/* 移动端 Logo（lg 下隐藏） */}
          <div className="lg:hidden text-center mb-8">
            <div className="flex items-center justify-center gap-2.5 mb-2">
              <span className="w-8 h-8 rounded-lg bg-accent-600 flex items-center justify-center text-white text-xs font-semibold">
                V
              </span>
              <span className="font-semibold text-xl text-stone-900 dark:text-stone-100">VoiceMemo</span>
            </div>
            <p className="text-stone-500 dark:text-stone-400 text-xs">实时语音识别 · 中英双语翻译</p>
          </div>

          {/* 卡片 */}
          <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/70 dark:border-stone-800 p-8">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}
