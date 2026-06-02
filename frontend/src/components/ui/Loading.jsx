import { cn } from '../../lib/utils'

export function Spinner({ size = 'md', className = '' }) {
  const sizes = { sm: 'h-4 w-4', md: 'h-8 w-8', lg: 'h-12 w-12' }
  return (
    <svg className={cn('animate-spin text-blue-600', sizes[size], className)} fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  )
}

export function PageLoading() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Spinner size="lg" />
    </div>
  )
}

function BaseSkeleton({ className = '' }) {
  return <div className={cn('animate-pulse bg-slate-200 dark:bg-slate-700 rounded', className)} />
}

export function LineSkeleton({ width = 'w-full', height = 'h-4' }) {
  return <BaseSkeleton className={cn(width, height)} />
}

export function AvatarSkeleton({ size = 'h-10 w-10' }) {
  return <BaseSkeleton className={cn('rounded-full', size)} />
}

export function TextBlockSkeleton({ lines = 3 }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: lines }, (_, i) => (
        <LineSkeleton key={i} width={i === lines - 1 ? 'w-2/3' : 'w-full'} />
      ))}
    </div>
  )
}

export function CardSkeleton() {
  return (
    <div className="bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-100 dark:border-slate-700/50 overflow-hidden">
      <div className="relative overflow-hidden">
        <BaseSkeleton className="h-48 w-full rounded-none" />
        <div className="absolute inset-0 shimmer" />
      </div>
      <div className="p-5 space-y-3">
        <div className="flex gap-2">
          <BaseSkeleton className="h-5 w-16 rounded-full" />
          <BaseSkeleton className="h-5 w-12 rounded-full" />
        </div>
        <LineSkeleton width="w-3/4" height="h-5" />
        <LineSkeleton width="w-full" height="h-4" />
        <LineSkeleton width="w-2/3" height="h-4" />
        <div className="flex items-center justify-between pt-2">
          <LineSkeleton width="w-24" height="h-4" />
          <BaseSkeleton className="h-9 w-28 rounded-xl" />
        </div>
      </div>
    </div>
  )
}

export function TableSkeleton({ rows = 5, columns = 4 }) {
  return (
    <div className="space-y-3">
      <div className="flex gap-4">
        {Array.from({ length: columns }, (_, i) => (
          <BaseSkeleton key={i} className="h-4 flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex gap-4">
          {Array.from({ length: columns }, (_, j) => (
            <BaseSkeleton key={j} className="h-8 flex-1" />
          ))}
        </div>
      ))}
    </div>
  )
}

export function Shimmer({ className = '' }) {
  return (
    <div className={cn('relative overflow-hidden', className)}>
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/20 dark:via-white/5 to-transparent" />
    </div>
  )
}

export { BaseSkeleton as Skeleton }
