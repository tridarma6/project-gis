import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowLeft, MapPin, Navigation } from 'lucide-react'
import Badge from '../ui/Badge'
import StatusBadge from '../ui/StatusBadge'
import RatingStars from '../ui/RatingStars'
import { isCurrentlyOpen } from '../../utils/helpers'

export default function BengkelHero({ bengkel, reviewCount }) {
  const isOpen = isCurrentlyOpen(bengkel.jam_buka, bengkel.jam_tutup)

  return (
    <div className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-violet-700 dark:from-slate-900 dark:via-blue-950 dark:to-slate-900 overflow-hidden">
      {bengkel.foto_url && (
        <div className="absolute inset-0">
          <img src={`/uploads/${bengkel.foto_url}`} alt={bengkel.name} className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/80 via-blue-700/80 to-violet-700/80 dark:from-slate-900/90 dark:via-blue-950/90 dark:to-slate-900/90" />
        </div>
      )}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 relative">
        <Link
          to="/bengkel"
          className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke daftar
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <Badge variant="primary" size="lg">{bengkel.category?.name || '-'}</Badge>
              {isOpen !== null && <StatusBadge isOpen={isOpen} />}
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-heading text-white mb-3">
              {bengkel.name}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-white/80 text-sm">
              <div className="flex items-center gap-1.5">
                <RatingStars rating={parseFloat(bengkel.rating || 0)} size="md" />
                <span className="text-white/60">({reviewCount})</span>
              </div>
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                {bengkel.kecamatan || 'Bandung'}
              </span>
            </div>
          </div>

          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${bengkel.latitude},${bengkel.longitude}`}
            target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 bg-white/15 backdrop-blur-md border border-white/20 text-white font-semibold rounded-xl hover:bg-white/25 transition-all shrink-0"
          >
            <Navigation className="h-5 w-5" />
            Petunjuk Arah
          </a>
        </motion.div>
      </div>
    </div>
  )
}
