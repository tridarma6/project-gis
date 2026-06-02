import { cn } from '../../lib/utils'

export default function StatusBadge({ isOpen, className = '' }) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold',
      isOpen
        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
        : 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400',
      className
    )}>
      <span className={cn(
        'h-1.5 w-1.5 rounded-full',
        isOpen ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'
      )} />
      {isOpen ? 'Buka' : 'Tutup'}
    </span>
  )
}
