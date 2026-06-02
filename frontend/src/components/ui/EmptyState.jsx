import { motion } from 'framer-motion'
import { Search } from 'lucide-react'
import Button from './Button'

export default function EmptyState({
  icon: Icon = Search,
  title = 'Tidak Ada Data',
  message = '',
  actionLabel = '',
  onAction,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center py-16"
    >
      <div className="w-20 h-20 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
        <Icon className="w-10 h-10 text-slate-400" />
      </div>
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">{title}</h3>
      {message && (
        <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mx-auto mb-6">{message}</p>
      )}
      {actionLabel && onAction && (
        <Button variant="outline" onClick={onAction}>{actionLabel}</Button>
      )}
    </motion.div>
  )
}
