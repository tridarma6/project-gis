import { useState, useEffect } from 'react'
import { Search, X } from 'lucide-react'
import { cn } from '../../lib/utils'

export default function SearchInput({
  value: externalValue,
  onChange,
  placeholder = 'Cari...',
  debounce = 300,
  className = '',
}) {
  const [local, setLocal] = useState(externalValue || '')

  useEffect(() => {
    setLocal(externalValue || '')
  }, [externalValue])

  useEffect(() => {
    if (!debounce) {
      onChange?.(local)
      return
    }
    const timer = setTimeout(() => {
      if (local !== externalValue) onChange?.(local)
    }, debounce)
    return () => clearTimeout(timer)
  }, [local, debounce])

  return (
    <div className={cn('relative', className)}>
      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
      <input
        type="text"
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-10 pr-9 py-2.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all"
      />
      {local && (
        <button
          type="button"
          onClick={() => setLocal('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          <X className="h-3.5 w-3.5 text-slate-400" />
        </button>
      )}
    </div>
  )
}
