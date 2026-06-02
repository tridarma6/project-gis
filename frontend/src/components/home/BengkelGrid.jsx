import { Link } from 'react-router-dom'
import { ArrowRight, Wrench } from 'lucide-react'
import BengkelCard from './BengkelCard'
import StaggerContainer, { StaggerItem } from '../animations/StaggerContainer'
import { CardSkeleton } from '../ui/Loading'

export default function BengkelGrid({ bengkels = [], loading = false, title = 'Bengkel Terpopuler', subtitle = 'Temukan bengkel pilihan terbaik di sekitar Anda' }) {
  return (
    <section className="relative py-20 sm:py-24 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-heading text-slate-900 dark:text-white">
              {title}
            </h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm sm:text-base">
              {subtitle}
            </p>
          </div>
          <Link
            to="/bengkel"
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors group shrink-0"
          >
            Lihat Semua
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
            {[1, 2, 3].map((i) => <CardSkeleton key={i} />)}
          </div>
        ) : bengkels.length > 0 ? (
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
            {bengkels.map((bengkel, i) => (
              <StaggerItem key={bengkel.ID || bengkel.id}>
                <BengkelCard bengkel={bengkel} index={i} />
              </StaggerItem>
            ))}
          </StaggerContainer>
        ) : (
          /* Empty State */
          <div className="text-center py-16">
            <div className="w-20 h-20 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
              <Wrench className="w-10 h-10 text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
              Belum Ada Bengkel
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mx-auto">
              Belum ada bengkel yang terdaftar. Silakan cek kembali nanti.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
