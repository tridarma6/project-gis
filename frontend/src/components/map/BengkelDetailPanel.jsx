import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, Clock, X, Navigation } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Badge from '../ui/Badge'
import RatingStars from '../ui/RatingStars'
import StatusBadge from '../ui/StatusBadge'
import { isCurrentlyOpen } from '../../utils/helpers'
import { formatRating } from '../../utils/formatters'

export function BengkelDetailDesktop({ selectedBengkel, onClose }) {
  const navigate = useNavigate()
  if (!selectedBengkel) return null

  return (
    <AnimatePresence>
      {selectedBengkel && (
        <motion.div
          initial={{ opacity: 0, x: 300 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 300 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="absolute top-4 right-4 bottom-4 w-80 z-[1000] hidden lg:block"
        >
          <div className="h-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-2xl border border-gray-200/50 dark:border-slate-700/50 shadow-elevated overflow-hidden flex flex-col">
            <div className="relative h-40 bg-gradient-to-br from-blue-500 to-violet-600 dark:from-blue-900 dark:to-violet-900">
              <div className="absolute inset-0 flex items-center justify-center">
                <MapPin className="w-16 h-16 text-white/20" />
              </div>
              <button
                onClick={onClose}
                className="absolute top-3 right-3 w-8 h-8 bg-black/20 backdrop-blur-md rounded-lg flex items-center justify-center text-white hover:bg-black/30 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="absolute bottom-3 left-4">
                <Badge variant="primary" size="sm">
                  {selectedBengkel.category?.name || '-'}
                </Badge>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div>
                <h3 className="text-lg font-bold font-heading text-slate-900 dark:text-white">
                  {selectedBengkel.name}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <RatingStars rating={parseFloat(selectedBengkel.rating || 0)} size="sm" />
                  <span className="text-xs text-slate-400">
                    ({selectedBengkel.total_reviews || selectedBengkel.jumlahReview || 0})
                  </span>
                  {isCurrentlyOpen(selectedBengkel.jam_buka, selectedBengkel.jam_tutup) !== null && (
                    <StatusBadge isOpen={isCurrentlyOpen(selectedBengkel.jam_buka, selectedBengkel.jam_tutup)} />
                  )}
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-2 text-slate-600 dark:text-slate-400">
                  <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{selectedBengkel.address || selectedBengkel.kecamatan || '-'}</span>
                </div>
                {selectedBengkel.jam_buka && (
                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                    <Clock className="h-4 w-4 shrink-0" />
                    <span>{selectedBengkel.jam_buka} - {selectedBengkel.jam_tutup || 'Selesai'}</span>
                  </div>
                )}
              </div>

              {selectedBengkel.description && (
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-3">
                  {selectedBengkel.description}
                </p>
              )}
            </div>

            <div className="p-4 border-t border-gray-100 dark:border-slate-700/50 space-y-2">
              <button
                onClick={() => navigate(`/bengkel/${selectedBengkel.id}`)}
                className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-violet-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all text-sm"
              >
                Lihat Detail Lengkap  
              </button>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${selectedBengkel.latitude},${selectedBengkel.longitude}`}
                target="_blank" rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all text-sm"
              >
                <Navigation className="h-4 w-4" />
                Petunjuk Arah
              </a>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function BengkelDetailPanel({ selectedBengkel, onClose }) {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 1024
  return isMobile ? (
    <BengkelBottomSheet selectedBengkel={selectedBengkel} onClose={onClose} />
  ) : (
    <BengkelDetailDesktop selectedBengkel={selectedBengkel} onClose={onClose} />
  )
}

export function BengkelBottomSheet({ selectedBengkel, onClose }) {
  const navigate = useNavigate()
  if (!selectedBengkel) return null

  return (
    <AnimatePresence>
      {selectedBengkel && (
        <motion.div
          initial={{ opacity: 0, y: 200 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 200 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="absolute bottom-0 left-0 right-0 z-[1000] lg:hidden"
        >
          <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-t-2xl border-t border-gray-200/50 dark:border-slate-700/50 shadow-elevated p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1 mr-4">
                <h3 className="font-bold font-heading text-slate-900 dark:text-white">
                  {selectedBengkel.name}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <RatingStars rating={parseFloat(selectedBengkel.rating || 0)} size="sm" />
                  <span className="text-xs text-slate-400">
                    ({selectedBengkel.total_reviews || 0})
                  </span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center"
              >
                <X className="h-4 w-4 text-slate-500" />
              </button>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-4">
              <MapPin className="h-3.5 w-3.5" />
              <span className="line-clamp-1">{selectedBengkel.address || selectedBengkel.kecamatan}</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => navigate(`/bengkel/${selectedBengkel.id}`)}
                className="flex-1 py-2.5 bg-gradient-to-r from-blue-600 to-violet-600 text-white font-semibold rounded-xl text-sm"
              >
                Detail
              </button>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${selectedBengkel.latitude},${selectedBengkel.longitude}`}
                target="_blank" rel="noopener noreferrer"
                className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-sm text-center"
              >
                Petunjuk Arah
              </a>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
