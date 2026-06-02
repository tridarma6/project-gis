import { Grid3X3, List } from 'lucide-react'
import { cn } from '../../lib/utils'

export default function ResultsHeader({ count, total, viewMode, onViewModeChange }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Menampilkan <span className="font-semibold text-slate-700 dark:text-slate-200">{count}</span> dari{' '}
        <span className="font-semibold text-slate-700 dark:text-slate-200">{total}</span> bengkel
      </p>
      <div className="flex items-center gap-1 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-1 shadow-sm">
        <button
          onClick={() => onViewModeChange('grid')}
          className={cn('p-2 rounded-lg transition-all', viewMode === 'grid' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300')}
        >
          <Grid3X3 className="h-4 w-4" />
        </button>
        <button
          onClick={() => onViewModeChange('list')}
          className={cn('p-2 rounded-lg transition-all', viewMode === 'list' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300')}
        >
          <List className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
