import { motion } from 'framer-motion'
import { AlertCircle, RefreshCw } from 'lucide-react'
import Button from './Button'

export default function ErrorMessage({
  message = 'Terjadi kesalahan. Silakan coba lagi.',
  onRetry,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center py-16"
    >
      <div className="w-20 h-20 rounded-2xl bg-red-50 dark:bg-red-500/10 flex items-center justify-center mx-auto mb-4">
        <AlertCircle className="w-10 h-10 text-red-400" />
      </div>
      <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mx-auto mb-6">{message}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" />
          Coba Lagi
        </Button>
      )}
    </motion.div>
  )
}
