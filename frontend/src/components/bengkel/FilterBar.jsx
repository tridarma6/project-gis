import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, MapPin, SlidersHorizontal } from 'lucide-react'
import Button from '../ui/Button'
import RegionSelects from '../ui/RegionSelects'

export default function FilterBar({
  search, onSearchChange,
  categoryFilter, onCategoryChange,
  provinceId, cityId, districtId,
  onRegionChange,
  categories = [],
  onSearch,
  onNearby,
  loading = false,
}) {
  const [showFilters, setShowFilters] = useState(false)

  return (
    <form onSubmit={onSearch}>
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama bengkel atau lokasi..."
            className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="px-4 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:border-blue-400 transition-all cursor-pointer appearance-none"
          >
            <option value="">Semua Kategori</option>
            {categories.map((cat) => (
              <optgroup key={cat.id} label={cat.name}>
                <option value={cat.id}>{cat.name}</option>
                {cat.children?.map((sub) => (
                  <option key={sub.id} value={sub.id}>&nbsp;&nbsp;&nbsp;{sub.name}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <div className="hidden sm:flex items-center gap-2">
            <RegionSelects
              provinceId={provinceId}
              cityId={cityId}
              districtId={districtId}
              onChange={onRegionChange}
              className="grid-cols-3 gap-2"
            />
          </div>
          <Button type="submit" variant="gradient" size="md" disabled={loading}>
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline">Cari</span>
          </Button>
          <Button type="button" variant="glass" size="md" onClick={onNearby} title="Cari terdekat">
            <MapPin className="h-4 w-4" />
          </Button>
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className="sm:hidden p-3 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="sm:hidden mt-3"
          >
            <RegionSelects
              provinceId={provinceId}
              cityId={cityId}
              districtId={districtId}
              onChange={onRegionChange}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  )
}
