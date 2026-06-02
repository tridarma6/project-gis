import { Star } from 'lucide-react'
import { cn } from '../../lib/utils'

export default function RatingStars({ rating = 0, size = 'md', showValue = true, className = '' }) {
  const sizeMap = { sm: 12, md: 16, lg: 20, xl: 24 }
  const textSize = { sm: 'text-xs', md: 'text-sm', lg: 'text-base', xl: 'text-lg' }
  const iconSize = sizeMap[size] || 16

  const fullStars = Math.floor(rating)
  const hasHalf = rating - fullStars >= 0.5

  return (
    <div className={cn('inline-flex items-center gap-1', className)}>
      <div className="flex items-center gap-0.5">
        {[...Array(5)].map((_, i) => {
          if (i < fullStars) {
            return <Star key={i} size={iconSize} className="fill-amber-400 text-amber-400" />
          } else if (i === fullStars && hasHalf) {
            return (
              <div key={i} className="relative">
                <Star size={iconSize} className="text-slate-200 dark:text-slate-600" />
                <div className="absolute inset-0 overflow-hidden w-1/2">
                  <Star size={iconSize} className="fill-amber-400 text-amber-400" />
                </div>
              </div>
            )
          } else {
            return <Star key={i} size={iconSize} className="text-slate-200 dark:text-slate-600" />
          }
        })}
      </div>
      {showValue && (
        <span className={cn('font-semibold text-slate-700 dark:text-slate-300', textSize[size])}>
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  )
}
