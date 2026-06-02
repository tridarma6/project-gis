import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Wrench, Navigation, Search } from 'lucide-react'
import { motion } from 'framer-motion'
import { bengkelAPI } from '../../services/bengkel.service'
import { useCategories } from '../../hooks/useCategories'
import { usePagination } from '../../hooks/usePagination'
import PageHeader from '../../components/ui/PageHeader'
import StaggerContainer, { StaggerItem } from '../../components/animations/StaggerContainer'
import { CardSkeleton } from '../../components/ui/Loading'
import EmptyState from '../../components/ui/EmptyState'
import Pagination from '../../components/ui/Pagination'
import BengkelCard from '../../components/home/BengkelCard'
import FilterBar from '../../components/bengkel/FilterBar'
import ActiveFilters from '../../components/bengkel/ActiveFilters'
import ResultsHeader from '../../components/bengkel/ResultsHeader'
import ListViewItem from '../../components/bengkel/ListViewItem'

const floatingIcons = [
  { icon: Wrench, className: 'top-1/4 left-[10%] w-10 h-10 text-blue-400/15', delay: 0 },
  { icon: Navigation, className: 'top-1/3 right-[15%] w-12 h-12 text-violet-400/15', delay: 1 },
  { icon: Search, className: 'bottom-1/4 right-[25%] w-8 h-8 text-cyan-400/15', delay: 2 },
]

export default function BengkelList() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { categories, loading: catLoading } = useCategories()
  const { page, limit, total, totalPages, pageNumbers, setPage, updatePagination } = usePagination()

  const [bengkels, setBengkels] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('category_id') || '')
  const [provinceId, setProvinceId] = useState(searchParams.get('province_id') ? Number(searchParams.get('province_id')) : '')
  const [cityId, setCityId] = useState(searchParams.get('city_id') ? Number(searchParams.get('city_id')) : '')
  const [districtId, setDistrictId] = useState(searchParams.get('region_id') ? Number(searchParams.get('region_id')) : '')
  const [viewMode, setViewMode] = useState('grid')

  const fetchBengkels = useCallback(async (pageNum = 1) => {
    setLoading(true)
    try {
      const params = { page: pageNum, limit: 12 }
      if (search) params.search = search
      if (categoryFilter) params.category_id = categoryFilter
      if (districtId) params.region_id = districtId
      else if (cityId) params.city_id = cityId
      else if (provinceId) params.province_id = provinceId
      const res = await bengkelAPI.list(params)
      setBengkels(res.data.data.data || [])
      updatePagination(res.data.data)
    } finally {
      setLoading(false)
    }
  }, [search, categoryFilter, provinceId, cityId, districtId, updatePagination])

  useEffect(() => {
    fetchBengkels(parseInt(searchParams.get('page') || '1'))
  }, [fetchBengkels, searchParams])

  const handleSearch = (e) => {
    e.preventDefault()
    const params = {}
    if (search) params.search = search
    if (categoryFilter) params.category_id = categoryFilter
    if (districtId) params.region_id = districtId
    else if (cityId) params.city_id = cityId
    else if (provinceId) params.province_id = provinceId
    params.page = '1'
    setSearchParams(params)
  }

  const handleNearby = () => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(async (pos) => {
      setLoading(true)
      try {
        const res = await bengkelAPI.nearby({ lat: pos.coords.latitude, lng: pos.coords.longitude, radius: 5, limit: 20 })
        setBengkels(res.data.data || [])
        updatePagination({ total: res.data.data?.length || 0, page: 1, limit: 20, total_pages: 1 })
      } finally {
        setLoading(false)
      }
    })
  }

  const handlePageChange = (p) => {
    const params = Object.fromEntries(searchParams.entries())
    params.page = String(p)
    setSearchParams(params)
  }

  const clearFilters = () => {
    setSearch('')
    setCategoryFilter('')
    setProvinceId('')
    setCityId('')
    setDistrictId('')
    setSearchParams({})
  }

  const handleRegionChange = ({ provinceId: p, cityId: c, districtId: d }) => {
    setProvinceId(p)
    setCityId(c)
    setDistrictId(d)
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Floating icons */}
      {floatingIcons.map((item, i) => (
        <motion.div
          key={i}
          className={`absolute pointer-events-none ${item.className}`}
          animate={{ y: [-8, 8, -8] }}
          transition={{ duration: 5 + item.delay, repeat: Infinity, ease: 'easeInOut', delay: item.delay }}
        >
          <item.icon className="w-full h-full" />
        </motion.div>
      ))}

      <PageHeader
        title="Cari Bengkel"
        subtitle="Temukan bengkel terbaik untuk kendaraan Anda. Filter berdasarkan lokasi, kategori, atau rating."
        badge={
          <>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Jelajahi semua bengkel
          </>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl rounded-2xl border border-gray-200/50 dark:border-slate-700/50 shadow-elevated p-4 sm:p-6 mb-8"
        >
          <FilterBar
            search={search}
            onSearchChange={setSearch}
            categoryFilter={categoryFilter}
            onCategoryChange={setCategoryFilter}
            provinceId={provinceId}
            cityId={cityId}
            districtId={districtId}
            onRegionChange={handleRegionChange}
            categories={categories}
            onSearch={handleSearch}
            onNearby={handleNearby}
            loading={loading}
          />
          <ActiveFilters
            search={search}
            categoryFilter={categoryFilter}
            provinceId={provinceId}
            cityId={cityId}
            districtId={districtId}
            onClearSearch={() => setSearch('')}
            onClearCategory={() => setCategoryFilter('')}
            onClearRegion={() => { setDistrictId(''); setCityId(''); setProvinceId('') }}
            onClearAll={clearFilters}
          />
        </motion.div>

        <ResultsHeader count={bengkels.length} total={total} viewMode={viewMode} onViewModeChange={setViewMode} />

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8 pb-12">
            {[1, 2, 3, 4, 5, 6].map((i) => <CardSkeleton key={i} />)}
          </div>
        ) : bengkels.length === 0 ? (
          <EmptyState
            title="Bengkel Tidak Ditemukan"
            message="Tidak ada bengkel yang sesuai dengan kriteria pencarian Anda. Coba ubah filter atau kata kunci."
            actionLabel="Reset Filter"
            onAction={clearFilters}
          />
        ) : (
          <>
            {viewMode === 'grid' && (
              <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8 mb-10">
                {bengkels.map((b) => (
                  <StaggerItem key={b.id}>
                    <BengkelCard bengkel={b} />
                  </StaggerItem>
                ))}
              </StaggerContainer>
            )}

            {viewMode === 'list' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 mb-10">
                {bengkels.map((b, i) => (
                  <ListViewItem key={b.id} bengkel={b} index={i} />
                ))}
              </motion.div>
            )}

            <Pagination page={page} totalPages={totalPages} pageNumbers={pageNumbers} onPageChange={handlePageChange} />
          </>
        )}
      </div>
    </div>
  )
}
