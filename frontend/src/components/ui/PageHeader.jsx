import { motion } from 'framer-motion'

export default function PageHeader({
  title,
  subtitle,
  badge,
  children,
  className = '',
}) {
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-blue-950 via-slate-900 to-violet-950 dark:from-black dark:via-slate-950 dark:to-blue-950 -mt-16 lg:-mt-20 pt-16 lg:pt-20 ${className}`}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-blue-500/15 via-transparent to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-violet-500/10 via-transparent to-transparent" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {badge && (
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-white/70 text-xs font-medium mb-4">
              {badge}
            </div>
          )}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-heading text-white mb-2">
            {title}
          </h1>
          {subtitle && (
            <p className="text-blue-100/80 text-sm sm:text-base max-w-xl">{subtitle}</p>
          )}
          {children}
        </motion.div>
      </div>
    </div>
  )
}
