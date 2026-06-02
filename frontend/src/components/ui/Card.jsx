import { cn } from '../../lib/utils'

const blurMap = {
  sm: 'backdrop-blur-sm',
  md: 'backdrop-blur-md',
  lg: 'backdrop-blur-lg',
  xl: 'backdrop-blur-xl',
  '2xl': 'backdrop-blur-2xl',
}

export default function Card({ children, className = '', padding = true, hover = false, glass = false, blur = 'xl' }) {
  return (
    <div
      className={cn(
        'rounded-2xl border transition-all duration-300',
        glass
          ? `bg-white/70 dark:bg-slate-900/70 border-white/20 dark:border-slate-700/30 shadow-glass ${blurMap[blur] || blurMap.xl}`
          : 'bg-white dark:bg-slate-800/90 border-slate-100 dark:border-slate-700/50 shadow-card',
        padding && 'p-6',
        hover && 'hover:shadow-elevated hover:-translate-y-1 hover:border-blue-100 dark:hover:border-blue-900/50',
        className
      )}
    >
      {children}
    </div>
  )
}
