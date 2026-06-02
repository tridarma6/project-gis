import { motion, AnimatePresence } from 'framer-motion'
import { Search, SlidersHorizontal, Navigation } from 'lucide-react'
import Card from '../ui/Card'
import Button from '../ui/Button'
import RegionSelects from '../ui/RegionSelects'

export default function SearchPanel({
  search, onSearchChange,
  categoryFilter, onCategoryChange,
  provinceId, cityId, districtId,
  onRegionChange,
  categories = [],
  radius, onRadiusChange,
  onSubmit, onNearby,
  showFilters, onToggleFilters,
  loading = false,
}) {
  return (
    <form onSubmit={onSubmit} className="absolute top-4 left-4 right-4 z-[1000] max-w-2xl mx-auto">
      <Card glass blur="xl" padding={false} className="p-3 sm:p-4">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari bengkel di peta..."
              className="w-full pl-9 pr-4 py-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="hidden sm:block px-3 py-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-sm outline-none cursor-pointer"
          >
            <option value="">Semua</option>
            {categories.map((cat) =>
              cat.children?.length > 0 ? (
                <optgroup key={cat.id} label={cat.name}>
                  <option value={cat.id}>{cat.name}</option>
                  {cat.children.map((sub) => <option key={sub.id} value={sub.id}>&nbsp;&nbsp;&nbsp;{sub.name}</option>)}
                </optgroup>
              ) : (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              )
            )}
          </select>
          <button
            type="button"
            onClick={onToggleFilters}
            className="sm:hidden p-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-600 dark:text-slate-300"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
          <Button variant="gradient" size="sm" type="submit" disabled={loading}>
            {loading ? (
              <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">{loading ? '...' : 'Cari'}</span>
          </Button>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="sm:hidden mt-2 space-y-2"
            >
              <select
                value={categoryFilter}
                onChange={(e) => onCategoryChange(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-sm outline-none cursor-pointer"
              >
                <option value="">Semua Kategori</option>
                {categories.map((cat) =>
                  cat.children?.length > 0 ? (
                    <optgroup key={cat.id} label={cat.name}>
                      <option value={cat.id}>{cat.name}</option>
                      {cat.children.map((sub) => <option key={sub.id} value={sub.id}>&nbsp;&nbsp;&nbsp;{sub.name}</option>)}
                    </optgroup>
                  ) : (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  )
                )}
              </select>
              <RegionSelects
                provinceId={provinceId}
                cityId={cityId}
                districtId={districtId}
                onChange={onRegionChange}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Always visible filter section with radius + nearby */}
        <div className="flex items-center gap-2 mt-2">
          <select
            value={radius}
            onChange={(e) => onRadiusChange(Number(e.target.value))}
            className="w-24 px-2 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs outline-none cursor-pointer"
          >
            <option value={1}>1 km</option>
            <option value={3}>3 km</option>
            <option value={5}>5 km</option>
            <option value={10}>10 km</option>
            <option value={25}>25 km</option>
          </select>
          <button
            type="button"
            onClick={onNearby}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <Navigation className="h-3.5 w-3.5" />
            Sekitar Saya
          </button>
        </div>
      </Card>
    </form>
  )
}
