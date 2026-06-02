import { Wrench, Building2, Cog } from 'lucide-react'

export const DEFAULT_MAP_CENTER = [-6.9175, 107.6191]
export const DEFAULT_MAP_ZOOM = 12
export const RATING_OPTIONS = [5, 4, 3, 2, 1]

export const CATEGORY_COLORS = {
  'bengkel-resmi': '#3b82f6',
  'bengkel-umum': '#10b981',
  'bengkel-spesialis': '#8b5cf6',
}

export const CATEGORY_CONFIG = {
  'bengkel-resmi': { icon: Building2, variant: 'primary', label: 'Bengkel Resmi' },
  'bengkel-umum': { icon: Wrench, variant: 'success', label: 'Bengkel Umum' },
  'bengkel-spesialis': { icon: Cog, variant: 'purple', label: 'Spesialis' },
}

export function getCategoryConfig(category) {
  if (!category) return CATEGORY_CONFIG['bengkel-umum']
  const slug = typeof category === 'string'
    ? category
    : (category.slug || category.name?.toLowerCase().replace(/\s+/g, '-') || '')
  return CATEGORY_CONFIG[slug] || {
    icon: Wrench,
    variant: 'default',
    label: typeof category === 'string' ? category : category.name,
  }
}

export const BOOKING_STATUS_CONFIG = {
  pending: { label: 'Menunggu', color: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300' },
  confirmed: { label: 'Dikonfirmasi', color: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300' },
  completed: { label: 'Selesai', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300' },
  cancelled: { label: 'Dibatalkan', color: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300' },
}

export const BOOKING_STATUS_TABS = [
  { key: '', label: 'Semua' },
  { key: 'pending', label: 'Menunggu' },
  { key: 'confirmed', label: 'Dikonfirmasi' },
  { key: 'completed', label: 'Selesai' },
  { key: 'cancelled', label: 'Dibatalkan' },
]

export const MAP_LEGEND_ITEMS = [
  { color: 'bg-blue-500', label: 'Resmi' },
  { color: 'bg-emerald-500', label: 'Umum' },
  { color: 'bg-violet-500', label: 'Spesialis' },
]
