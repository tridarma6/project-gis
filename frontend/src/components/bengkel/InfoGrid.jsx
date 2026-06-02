import { motion } from 'framer-motion'
import { MapPin, Phone, Clock } from 'lucide-react'

const infoItems = (bengkel, regionChain) => [
  { icon: MapPin, label: 'Alamat', value: bengkel.address || '-' },
  { icon: MapPin, label: 'Lokasi', value: regionChain.length > 0 ? regionChain.map((r) => r.name).join(' > ') : (bengkel.kecamatan || '-') },
  { icon: Phone, label: 'Telepon', value: bengkel.phone || '-' },
  { icon: Clock, label: 'Jam Operasional', value: bengkel.jam_buka ? `${bengkel.jam_buka} - ${bengkel.jam_tutup || 'Selesai'}` : '-' },
]

export default function InfoGrid({ bengkel, regionChain }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      className="grid grid-cols-1 sm:grid-cols-2 gap-4"
    >
      {infoItems(bengkel, regionChain).map((item) => (
        <div key={item.label} className="bg-white dark:bg-slate-800/90 rounded-2xl border border-gray-100 dark:border-slate-700/50 shadow-card p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center">
              <item.icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{item.label}</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.value}</p>
            </div>
          </div>
        </div>
      ))}
    </motion.div>
  )
}
