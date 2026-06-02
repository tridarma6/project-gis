import { memo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MapPin, Clock, ArrowRight } from 'lucide-react'
import Badge from '../ui/Badge'
import StatusBadge from '../ui/StatusBadge'
import RatingStars from '../ui/RatingStars'
import { cn } from '../../lib/utils'
import { isCurrentlyOpen } from '../../utils/helpers'
import { getCategoryConfig } from '../../utils/constants'

function BengkelCardInner({ bengkel, index = 0 }) {
  const catConfig = getCategoryConfig(bengkel.kategori || bengkel.category)
  const isOpen = isCurrentlyOpen(bengkel.jam_buka, bengkel.jam_tutup)
  const CatIcon = catConfig.icon

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link
        to={`/bengkel/${bengkel.ID || bengkel.id}`}
        className={cn(
          'group block bg-white dark:bg-slate-800/90 rounded-2xl border border-gray-100 dark:border-slate-700/50 shadow-card',
          'hover:shadow-elevated hover:-translate-y-1.5 transition-all duration-300 overflow-hidden',
          'hover:border-blue-100 dark:hover:border-blue-900/50'
        )}
      >
        {/* Thumbnail */}
        <div className="relative h-44 sm:h-48 bg-gradient-to-br from-blue-100 via-blue-50 to-violet-100 dark:from-slate-700 dark:via-slate-800 dark:to-slate-700 overflow-hidden">
          {bengkel.foto_url ? (
            <img src={`/uploads/${bengkel.foto_url}`} alt={bengkel.nama || bengkel.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <CatIcon className="w-16 h-16 text-blue-300/40 dark:text-blue-500/20 group-hover:scale-110 transition-transform duration-500" />
            </div>
          )}

          {/* Category Badge */}
          <div className="absolute top-3 left-3">
            <Badge variant={catConfig.variant} size="sm" dot>
              <CatIcon className="w-3 h-3" />
              {catConfig.label}
            </Badge>
          </div>

          {/* Status Badge */}
          {isOpen !== null && (
            <div className="absolute top-3 right-3">
              <StatusBadge isOpen={isOpen} />
            </div>
          )}

          {/* Gradient Overlay on Hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-white/60 dark:from-slate-800/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5">
          {/* Name */}
          <h3 className="text-base sm:text-lg font-bold font-heading text-slate-900 dark:text-white mb-2 line-clamp-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            {bengkel.nama || bengkel.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-2 mb-2.5">
            <RatingStars rating={parseFloat(bengkel.rating || bengkel.average_rating || 0)} size="sm" />
            <span className="text-xs text-slate-400">
              ({bengkel.total_reviews || bengkel.jumlahReview || 0})
            </span>
          </div>

          {/* Description */}
          {(bengkel.deskripsi || bengkel.description) && (
            <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-3 leading-relaxed">
              {bengkel.deskripsi || bengkel.description}
            </p>
          )}

          {/* Location & Hours */}
          <div className="space-y-2 mb-4">
            <div className="flex items-start gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-slate-400" />
              <span className="line-clamp-1">{bengkel.alamat || bengkel.address || bengkel.kecamatan || '-'}</span>
            </div>
            {bengkel.jam_buka && (
              <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                <Clock className="h-4 w-4 shrink-0 text-slate-400" />
                <span>{bengkel.jam_buka} - {bengkel.jam_tutup || 'Selesai'}</span>
              </div>
            )}
          </div>

          {/* Action */}
          <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-slate-700/50">
            {bengkel.jarak && (
              <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                {bengkel.jarak.toFixed(1)} km
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 group-hover:gap-2.5 transition-all">
              Lihat Detail
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

const BengkelCard = memo(BengkelCardInner)
export default BengkelCard
