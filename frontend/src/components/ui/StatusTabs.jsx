import { cn } from '../../lib/utils'

export default function StatusTabs({ tabs = [], active, onChange, className = '' }) {
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {tabs.map((tab) => {
        const key = tab.key ?? tab.value ?? tab.label
        const label = tab.label
        return (
          <button
            key={key}
            onClick={() => onChange(key)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
              active === key
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            )}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
