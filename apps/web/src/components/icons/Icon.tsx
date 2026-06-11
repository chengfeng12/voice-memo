import { type IconName, iconPaths, spinnerPaths } from './icons'

interface IconProps {
  name: IconName | 'spinner'
  className?: string
  /** 仅 spinner 使用，非 spinner 时忽略 */
  strokeWidth?: number
}

export default function Icon({ name, className = 'w-5 h-5', strokeWidth = 1.5 }: IconProps) {
  if (name === 'spinner') {
    return (
      <svg className={`animate-spin ${className}`} fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={strokeWidth} />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
    )
  }

  const paths = iconPaths[name]
  if (!paths) return null

  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      strokeWidth={strokeWidth}
    >
      {paths.map((d, i) => (
        <path key={i} strokeLinecap="round" strokeLinejoin="round" d={d} />
      ))}
    </svg>
  )
}

export type { IconName } from './icons'
