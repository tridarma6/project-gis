import { motion, AnimatePresence } from 'framer-motion'
import { Search, CheckCircle, AlertCircle, X } from 'lucide-react'
import Card from '../ui/Card'

export default function SearchSummaryToast({ summary, onDismiss }) {
  return (
    <AnimatePresence>
      {summary && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] max-w-md w-full px-4"
          style={{ marginTop: '72px' }}
        >
          <Card
            glass
            blur="xl"
            padding={false}
            className={`px-4 py-3 flex items-center gap-2.5 text-sm font-medium shadow-lg ${
              summary.type === 'success'
                ? 'text-emerald-700 dark:text-emerald-300'
                : summary.type === 'error'
                ? 'text-red-700 dark:text-red-300'
                : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            {summary.type === 'success' ? (
              <CheckCircle className="h-4 w-4 shrink-0 text-emerald-500" />
            ) : summary.type === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
            ) : (
              <Search className="h-4 w-4 shrink-0 text-slate-400" />
            )}
            <span>{summary.message}</span>
            <button
              onClick={onDismiss}
              className="ml-auto shrink-0 p-1 hover:bg-black/10 dark:hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
