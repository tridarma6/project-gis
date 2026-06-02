import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Phone, Clock, MapPin, ExternalLink, Calendar } from 'lucide-react'
import Button from '../ui/Button'
import { useAuth } from '../../contexts/AuthContext'

function InfoCard({ children, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      className="bg-white dark:bg-slate-800/90 rounded-2xl border border-gray-100 dark:border-slate-700/50 shadow-card p-6"
    >
      {children}
    </motion.div>
  )
}

export default function SidebarInfo({ bengkel, regionChain, onBooking }) {
  const { user } = useAuth()

  return (
    <div className="space-y-6">
      {bengkel.foto_url && (
        <div className="rounded-2xl overflow-hidden shadow-card">
          <img src={`/uploads/${bengkel.foto_url}`} alt={bengkel.name} className="w-full h-48 object-cover" />
        </div>
      )}
      <InfoCard delay={0.2}>
        <h3 className="font-bold font-heading text-slate-900 dark:text-white mb-4">Informasi Lengkap</h3>
        <div className="space-y-4 text-sm">
          {[
            { icon: Phone, label: 'Telepon', value: bengkel.phone || '-' },
            { icon: Clock, label: 'Jam Operasional', value: `${bengkel.jam_buka || '-'} - ${bengkel.jam_tutup || '-'}` },
            { icon: MapPin, label: 'Alamat', value: bengkel.address || '-', extra: regionChain.length > 0 && (
              <p className="text-xs text-blue-500 mt-1">{regionChain.map((r) => r.name).join(' > ')}</p>
            )},
          ].map((item) => (
            <div key={item.label} className="flex items-start gap-3">
              <item.icon className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-slate-500 text-xs">{item.label}</p>
                <p className="text-slate-900 dark:text-slate-100 font-medium">{item.value}</p>
                {item.extra}
              </div>
            </div>
          ))}
        </div>
      </InfoCard>

      <InfoCard delay={0.25}>
        <h3 className="font-bold font-heading text-slate-900 dark:text-white mb-3">Navigasi</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
          Dapatkan petunjuk arah menuju bengkel ini melalui Google Maps.
        </p>
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${bengkel.latitude},${bengkel.longitude}`}
          target="_blank" rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-violet-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-blue-500/25 transition-all"
        >
          <ExternalLink className="h-4 w-4" />
          Buka di Google Maps
        </a>
      </InfoCard>

      {user && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
          <Button onClick={onBooking} variant="gradient" size="lg" className="w-full mb-4">
            <Calendar className="h-5 w-5" />
            Buat Booking
          </Button>
        </motion.div>
      )}

      {!user && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-blue-50 dark:bg-blue-500/10 rounded-xl p-4 text-center"
        >
          <p className="text-sm text-blue-700 dark:text-blue-300">
            <Link to="/login" className="font-semibold hover:underline">Masuk</Link> atau{' '}
            <Link to="/register" className="font-semibold hover:underline">Daftar</Link> untuk booking
          </p>
        </motion.div>
      )}

      {bengkel.user && (
        <InfoCard delay={0.35}>
          <h3 className="font-bold font-heading text-slate-900 dark:text-white mb-3">Pemilik</h3>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-400 to-slate-500 flex items-center justify-center text-sm font-bold text-white">
              {bengkel.user.name?.[0] || '?'}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{bengkel.user.name || '-'}</p>
              <p className="text-xs text-slate-500">{bengkel.user.email || ''}</p>
            </div>
          </div>
        </InfoCard>
      )}
    </div>
  )
}
