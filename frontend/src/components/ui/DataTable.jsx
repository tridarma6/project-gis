import { cn } from '../../lib/utils'
import { TableSkeleton } from './Loading'
import EmptyState from './EmptyState'
import ErrorMessage from './ErrorMessage'

export default function DataTable({
  columns = [],
  data = [],
  loading = false,
  error = null,
  onRetry,
  emptyIcon,
  emptyTitle,
  emptyMessage,
  emptyAction,
  onEmptyAction,
}) {
  if (error) return <ErrorMessage message={error} onRetry={onRetry} />
  if (loading) return <TableSkeleton rows={5} columns={columns.length} />
  if (data.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle || 'Tidak Ada Data'}
        message={emptyMessage}
        actionLabel={emptyAction}
        onAction={onEmptyAction}
      />
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
            {columns.map((col, i) => (
              <th
                key={col.key || i}
                className={cn(
                  'px-4 py-3 font-medium text-slate-600 dark:text-slate-300',
                  col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left',
                  col.hideOnMobile && 'hidden md:table-cell',
                  col.className
                )}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr
              key={row.id || i}
              className="border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={cn(
                    'px-4 py-3',
                    col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : '',
                    col.hideOnMobile && 'hidden md:table-cell',
                    col.nowrap && 'whitespace-nowrap'
                  )}
                >
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
