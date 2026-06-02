import { useState } from 'react'
import { Search, MapPin, X } from 'lucide-react'
import { cn } from '../../lib/utils'

export default function SearchBar({ onSearch, categories = [], className = '' }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [isFocused, setIsFocused] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (onSearch) onSearch({ query, category })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'relative transition-all duration-300',
        isFocused && 'scale-[1.01]',
        className
      )}
    >
      <div className={cn(
        'flex flex-col sm:flex-row gap-3 p-2 rounded-2xl transition-all duration-300',
        'bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border shadow-elevated',
        isFocused
          ? 'border-blue-400 dark:border-blue-500 shadow-premium'
          : 'border-gray-200/50 dark:border-slate-700/50 shadow-glass'
      )}>
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Cari nama bengkel atau lokasi..."
            className="w-full pl-11 pr-4 py-3.5 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 border-none outline-none rounded-xl"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              <X className="h-4 w-4 text-slate-400" />
            </button>
          )}
        </div>

        {categories.length > 0 && (
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-4 py-3.5 bg-transparent text-sm text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-400 transition-colors cursor-pointer appearance-none"
          >
            <option value="" className='dark:bg-slate-700 '>Semua Kategori</option>
            {categories.map((cat) => (
              cat.children?.length > 0 ? (
                <optgroup key={cat.id} label={cat.name} className='dark:bg-slate-700'>
                  {cat.children.map((sub) => (
                    <option key={sub.id} value={sub.id} className='dark:bg-slate-700'>{sub.name}</option>
                  ))}
                </optgroup>
              ) : (
                <option key={cat.id} value={cat.id} className='dark:bg-slate-700'>{cat.name}</option>
              )
            ))}
          </select>
        )}

        <button
          type="submit"
          className="btn-gradient px-6 py-3.5 flex items-center gap-2 text-sm font-semibold whitespace-nowrap"
        >
          <Search className="h-4 w-4" />
          Cari Sekarang
        </button>
      </div>
    </form>
  )
}

export function LocationButton({ onClick, loading = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="flex items-center gap-2 px-5 py-3 text-sm font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 hover:bg-blue-100 dark:hover:bg-blue-500/20 rounded-xl transition-all duration-200 border border-blue-200/50 dark:border-blue-500/20 disabled:opacity-50"
    >
      <MapPin className={cn('h-4 w-4', loading && 'animate-pulse')} />
      {loading ? 'Mendeteksi...' : 'Gunakan Lokasi Saya'}
    </button>
  )
}
