import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Building2, Wrench, Star, Navigation, TrendingUp } from 'lucide-react'
import AnimatedCounter from '../animations/AnimatedCounter'
import FadeInView from '../animations/FadeInView'
import { statsAPI } from '../../services/api'

const iconMap = {
  'Total Bengkel': { icon: Building2, color: 'from-blue-500 to-blue-600', bgColor: 'bg-blue-50 dark:bg-blue-500/10' },
  'Rating Tinggi': { icon: Star, color: 'from-amber-500 to-orange-500', bgColor: 'bg-amber-50 dark:bg-amber-500/10' },
}

const fallbackStats = [
  { icon: Building2, end: 0, label: 'Total Bengkel', suffix: '+', color: 'from-blue-500 to-blue-600', bgColor: 'bg-blue-50 dark:bg-blue-500/10' },
  { icon: Star, end: 0, label: 'Rating Tinggi', suffix: '+', color: 'from-amber-500 to-orange-500', bgColor: 'bg-amber-50 dark:bg-amber-500/10' },
]

export default function StatsSection() {
  const [stats, setStats] = useState(fallbackStats)

  useEffect(() => {
    statsAPI.get().then((res) => {
      const data = res.data.data
      if (!data) return
      const items = [
        { icon: Building2, end: data.total_bengkel || 0, label: 'Total Bengkel', suffix: '+', color: 'from-blue-500 to-blue-600', bgColor: 'bg-blue-50 dark:bg-blue-500/10' },
        ...(data.categories || []).map((cat, i) => {
          const mapped = iconMap[cat.name] || {}
          const colors = [
            { color: 'from-emerald-500 to-emerald-600', bgColor: 'bg-emerald-50 dark:bg-emerald-500/10' },
            { color: 'from-violet-500 to-violet-600', bgColor: 'bg-violet-50 dark:bg-violet-500/10' },
          ]
          return {
            icon: mapped.icon || Wrench,
            end: cat.total || 0,
            label: cat.name,
            suffix: '+',
            ...colors[i % colors.length],
          }
        }),
        { icon: Star, end: data.rating_tinggi || 0, label: 'Rating Tinggi', suffix: '+', color: 'from-amber-500 to-orange-500', bgColor: 'bg-amber-50 dark:bg-amber-500/10' },
        { icon: TrendingUp, end: 98, label: 'Kepuasan', suffix: '%', color: 'from-cyan-500 to-teal-500', bgColor: 'bg-cyan-50 dark:bg-cyan-500/10' },
      ]
      setStats(items)
    }).catch(() => {})
  }, [])

  return (
    <section className="relative py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeInView>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="group relative bg-white dark:bg-slate-800/90 rounded-2xl p-5 sm:p-6 border border-gray-100 dark:border-slate-700/50 shadow-card hover:shadow-elevated transition-all duration-300 hover:-translate-y-1"
              >
                <div className={`w-12 h-12 rounded-xl ${stat.bgColor} flex items-center justify-center mb-3 sm:mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <stat.icon className={`w-6 h-6 bg-gradient-to-br ${stat.color} bg-clip-text text-transparent`} />
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold font-heading text-slate-900 dark:text-white mb-1">
                  <AnimatedCounter end={stat.end} suffix={stat.suffix} duration={2000 + i * 150} />
                </div>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </FadeInView>
      </div>
    </section>
  )
}
