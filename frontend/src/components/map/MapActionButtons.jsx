import { Crosshair, Layers } from 'lucide-react'

export default function MapActionButtons({ onNearby, locLoading = false }) {
  return (
    <div className="absolute bottom-6 right-4 z-[1000] flex flex-col gap-2">
      <button
        onClick={onNearby}
        disabled={locLoading}
        className="w-11 h-11 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md rounded-xl shadow-lg flex items-center justify-center text-blue-600 dark:text-blue-400 hover:bg-white dark:hover:bg-slate-700 transition-all disabled:opacity-50"
        title="Lokasi Saya"
      >
        <Crosshair className={`h-5 w-5 ${locLoading ? 'animate-spin' : ''}`} />
      </button>
      <button
        className="w-11 h-11 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md rounded-xl shadow-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 transition-all"
        title="Ganti Tile"
      >
        <Layers className="h-5 w-5" />
      </button>
    </div>
  )
}
