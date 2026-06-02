import { memo } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Home, Search, Map, User } from 'lucide-react'
import { cn } from '../../lib/utils'

const items = [
  { to: '/', icon: Home, label: 'Beranda' },
  { to: '/bengkel', icon: Search, label: 'Cari' },
  { to: '/map', icon: Map, label: 'Peta' },
  { to: '/login', icon: User, label: 'Akun' },
]

function MobileBottomNavInner() {
  const location = useLocation()

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl border-t border-slate-200/50 dark:border-slate-700/50 safe-area-pb">
      <div className="flex items-center justify-around h-16">
        {items.map((item) => {
          const isActive = location.pathname === item.to
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                'flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-xl transition-all duration-200 min-w-[64px]',
                isActive
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
              )}
            >
              <div className={cn(
                'p-1.5 rounded-lg transition-all duration-200',
                isActive && 'bg-blue-50 dark:bg-blue-500/10'
              )}>
                <item.icon className={cn('h-5 w-5', isActive && 'scale-110')} />
              </div>
              <span className="text-[10px] font-medium leading-none">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

const MobileBottomNav = memo(MobileBottomNavInner)
export default MobileBottomNav
