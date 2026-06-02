import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Navigation, Star, Wrench, Building2 } from 'lucide-react'
import SearchBar, { LocationButton } from '../ui/SearchBar'
import AnimatedCounter from '../animations/AnimatedCounter'
import { statsAPI } from '../../services/api'

const iconMap = {
  'Total Bengkel': { icon: Building2 },
  'Rating Tinggi': { icon: Star },
}

const fallbackStats = [
  { icon: Building2, end: 0, label: 'Total Bengkel', suffix: '+' },
  { icon: Star, end: 0, label: 'Rating Tinggi', suffix: '+' },
]

const floatingItems = [
  { icon: Wrench, className: 'top-1/4 left-[15%] w-12 h-12 text-blue-400/20', delay: 0 },
  { icon: Navigation, className: 'top-1/3 right-[20%] w-16 h-16 text-violet-400/20', delay: 1 },
  { icon: Star, className: 'bottom-1/4 left-[25%] w-10 h-10 text-cyan-400/20', delay: 2 },
  { icon: Building2, className: 'bottom-1/3 right-[15%] w-14 h-14 text-blue-300/20', delay: 0.5 },
]

export default function HeroSection({ categories = [], onSearch, onGetLocation, locationLoading }) {
  const [stats, setStats] = useState(fallbackStats)

  useEffect(() => {
    statsAPI.get().then((res) => {
      const data = res.data.data
      if (!data) return
      const items = [
        { icon: Building2, end: data.total_bengkel || 0, label: 'Total Bengkel', suffix: '+' },
        ...(data.categories || []).map((cat) => ({
          icon: iconMap[cat.name]?.icon || Wrench,
          end: cat.total || 0,
          label: cat.name,
          suffix: '+',
        })),
        { icon: Star, end: data.rating_tinggi || 0, label: 'Rating Tinggi', suffix: '+' },
      ]
      setStats(items)
    }).catch(() => {})
  }, [])

  return (
    <section className="relative min-h-[90vh] flex flex-col">
      {/* Animated Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-slate-900 to-violet-950 dark:from-black dark:via-slate-950 dark:to-blue-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-blue-500/20 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-violet-500/15 via-transparent to-transparent" />
        <div
          className="absolute inset-0 opacity-30 animated-gradient"
          style={{
            backgroundImage: 'radial-gradient(circle at 30% 50%, rgba(59,130,246,0.3) 0%, transparent 50%), radial-gradient(circle at 70% 50%, rgba(139,92,246,0.2) 0%, transparent 50%)',
          }}
        />
      </div>

      {/* Grid Pattern Overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      {/* Floating Decorative Elements */}
      {floatingItems.map((item, i) => (
        <motion.div
          key={i}
          className={`absolute pointer-events-none ${item.className}`}
          animate={{ y: [-10, 10, -10], rotate: [0, 5, -5, 0] }}
          transition={{ duration: 6 + item.delay, repeat: Infinity, ease: 'easeInOut', delay: item.delay }}
        >
          <item.icon className="w-full h-full" />
        </motion.div>
      ))}

      {/* Grid Dots */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[20%] left-[10%] w-2 h-2 bg-blue-400/30 rounded-full" />
        <div className="absolute top-[40%] right-[30%] w-1.5 h-1.5 bg-violet-400/30 rounded-full" />
        <div className="absolute bottom-[30%] left-[40%] w-2 h-2 bg-cyan-400/30 rounded-full" />
        <div className="absolute top-[60%] right-[10%] w-1 h-1 bg-blue-400/20 rounded-full" />
        <div className="absolute top-[25%] right-[45%] w-3 h-3 bg-blue-400/10 rounded-full" />
      </div>

      {/* Content - flex-grow to fill remaining space */}
      <div className="relative flex-1 flex items-center w-full">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 lg:pt-40 pb-8">
          <div className="max-w-4xl mx-auto text-center">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 dark:bg-white/5 backdrop-blur-md border border-white/10 text-white/80 text-sm font-medium mb-6"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Platform Pencarian Bengkel Terpercaya
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold font-heading text-white leading-[1.1] mb-6 text-balance"
            >
              Temukan Bengkel{' '}
              <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                Terbaik
              </span>{' '}
              di Sekitar Anda
            </motion.h1>

            {/* Subheadline */}
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed"
            >
              Ribuan bengkel terpercaya siap membantu perawatan kendaraan Anda. Cari berdasarkan lokasi, kategori, atau rating.
            </motion.p>

            {/* Search Section */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="max-w-3xl mx-auto mb-6"
            >
              <SearchBar onSearch={onSearch} categories={categories} />
            </motion.div>

            {/* Location Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex justify-center"
            >
              <LocationButton onClick={onGetLocation} loading={locationLoading} />
            </motion.div>
          </div>
        </div>
      </div>

      {/* Stats Strip - part of normal flow, pushes next section down naturally */}
      <div className="relative z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 sm:pb-12">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.6 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4"
          >
            {stats.map((stat, i) => (
              <div
                key={stat.label}
                className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl rounded-2xl p-4 sm:p-5 border border-white/20 dark:border-slate-700/50 shadow-elevated hover:shadow-premium transition-all duration-300 hover:-translate-y-1 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-500 dark:from-blue-400 dark:to-cyan-400 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <stat.icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-extrabold font-heading text-slate-900 dark:text-white">
                      <AnimatedCounter end={stat.end} suffix={stat.suffix} duration={2000 + i * 200} />
                    </div>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
                      {stat.label}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}
