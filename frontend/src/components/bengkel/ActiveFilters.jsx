import { X } from 'lucide-react'
import Badge from '../ui/Badge'

export default function ActiveFilters({
  search, categoryFilter, provinceId, cityId, districtId,
  onClearSearch, onClearCategory, onClearRegion, onClearAll,
}) {
  const hasFilters = search || categoryFilter || provinceId || cityId || districtId
  if (!hasFilters) return null

  return (
    <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-slate-100 dark:border-slate-700/50">
      <span className="text-xs text-slate-500">Filter aktif:</span>
      {search && (
        <Badge variant="primary" size="sm">
          {search}
          <button onClick={onClearSearch} className="ml-1 hover:opacity-70"><X className="h-3 w-3" /></button>
        </Badge>
      )}
      {categoryFilter && (
        <Badge variant="purple" size="sm">
          Kategori
          <button onClick={onClearCategory} className="ml-1 hover:opacity-70"><X className="h-3 w-3" /></button>
        </Badge>
      )}
      {(districtId || cityId || provinceId) && (
        <Badge variant="cyan" size="sm">
          Wilayah
          <button onClick={onClearRegion} className="ml-1 hover:opacity-70"><X className="h-3 w-3" /></button>
        </Badge>
      )}
      <button onClick={onClearAll} className="text-xs text-red-500 hover:text-red-600 font-medium ml-auto">
        Hapus semua
      </button>
    </div>
  )
}
