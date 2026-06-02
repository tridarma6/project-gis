import { memo } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import Badge from '../ui/Badge'
import RatingStars from '../ui/RatingStars'
import StatusBadge from '../ui/StatusBadge'
import { isCurrentlyOpen } from '../../utils/helpers'

function ListViewItemInner({ bengkel, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.03 }}
    >
      <Link
        to={`/bengkel/${bengkel.id}`}
        className="group flex items-start gap-4 sm:gap-6 bg-white dark:bg-slate-800/90 rounded-2xl border border-gray-100 dark:border-slate-700/50 shadow-card hover:shadow-elevated hover:-translate-y-0.5 transition-all duration-300 p-4 sm:p-5"
      >
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-gradient-to-br from-blue-100 to-violet-100 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center shrink-0">
          <MapPin className="w-8 h-8 text-blue-300/50" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-bold font-heading text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {bengkel.name}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="primary" size="sm">{bengkel.category?.name || '-'}</Badge>
                {isCurrentlyOpen(bengkel.jam_buka, bengkel.jam_tutup) !== null && (
                  <StatusBadge isOpen={isCurrentlyOpen(bengkel.jam_buka, bengkel.jam_tutup)} />
                )}
              </div>
            </div>
            <RatingStars rating={parseFloat(bengkel.rating || 0)} size="sm" />
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-1 mt-1">
            {bengkel.description || bengkel.address}
          </p>
          <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
            <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {bengkel.kecamatan || '-'}</span>
            {bengkel.jam_buka && (
              <span>{bengkel.jam_buka} - {bengkel.jam_tutup || 'Selesai'}</span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

const ListViewItem = memo(ListViewItemInner)
export default ListViewItem
