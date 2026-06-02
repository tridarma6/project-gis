import { memo } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Clock, MapPin, ChevronRight, XCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BOOKING_STATUS_CONFIG } from '../../utils/constants'
import { canCancelBooking } from '../../utils/helpers'

function BookingCardInner({ booking, index = 0, onCancel }) {
  const statusConf = BOOKING_STATUS_CONFIG[booking.status] || {}

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-white dark:bg-slate-800/90 rounded-2xl border border-gray-100 dark:border-slate-700/50 shadow-card p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Link
              to={`/bengkel/${booking.bengkel_id}`}
              className="text-lg font-bold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              {booking.bengkel?.name || 'Bengkel'}
            </Link>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConf.color || ''}`}>
              {statusConf.label || booking.status}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-blue-500" />
              {booking.booking_date}
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-blue-500" />
              {booking.booking_time}
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-blue-500" />
              {booking.bengkel?.kecamatan || '-'}
            </div>
          </div>

          {booking.service_description && (
            <p className="text-sm text-slate-500 mt-3 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl">
              {booking.service_description}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2 shrink-0">
          {canCancelBooking(booking.status) && (
            <button
              onClick={() => onCancel?.(booking.id)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-colors"
            >
              <XCircle className="h-4 w-4" />
              Batalkan
            </button>
          )}
          <Link
            to={`/bengkel/${booking.bengkel_id}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-xl transition-colors"
          >
            Detail
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </motion.div>
  )
}

const BookingCard = memo(BookingCardInner)
export default BookingCard
