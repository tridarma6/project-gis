import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { AlertTriangle, RefreshCw, ArrowLeft } from 'lucide-react'
import Button from './Button'

export default function ErrorFallback({ error, onRetry }) {
  const navigate = useNavigate()

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center justify-center min-h-[60vh] p-6"
    >
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-2xl bg-red-50 dark:bg-red-500/10 flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-10 h-10 text-red-500" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
          Terjadi Kesalahan
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
          {error?.message || 'Terjadi kesalahan yang tidak terduga. Silakan coba lagi.'}
        </p>
        <div className="flex items-center justify-center gap-3">
          <Button variant="outline" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4" />
            Kembali
          </Button>
          {onRetry && (
            <Button onClick={onRetry}>
              <RefreshCw className="h-4 w-4" />
              Coba Lagi
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  )
}
