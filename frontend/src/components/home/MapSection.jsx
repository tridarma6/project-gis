import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Navigation, Maximize2 } from 'lucide-react'
import MapView from '../map/MapView'
import Card from '../ui/Card'

export default function MapSection({ bengkels = [], center = [-6.9175, 107.6191], zoom = 12, onMapReady, onMarkerClick, userLocation = null }) {
  const [routeDestination, setRouteDestination] = useState(null)

  const handleRouteClick = useCallback((bengkel) => {
    setRouteDestination(bengkel)
  }, [])

  const handleMapClick = useCallback(() => {
    setRouteDestination(null)
  }, [])
  const [isSatellite, setIsSatellite] = useState(false)
  return (
    <section className="relative py-20 sm:py-24 lg:py-28 bg-slate-50 dark:bg-slate-950/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          className="text-center mb-10 sm:mb-12"
        >
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-heading text-slate-900 dark:text-white mb-3">
            Jelajahi Peta Interaktif
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base max-w-2xl mx-auto">
            Lihat lokasi bengkel secara real-time di peta. Temukan bengkel terdekat dengan mudah.
          </p>
        </motion.div>

        {/* Map Container */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          className="relative rounded-3xl shadow-elevated border border-gray-200/50 dark:border-slate-700/50 bg-white dark:bg-slate-800"
        >
          {/* Map wrapper with responsive height — overflow-hidden only here so map corners are rounded but floating panels remain visible */}
          <div className="relative w-full h-[50vh] min-h-[350px] max-h-[600px] overflow-hidden rounded-3xl">
            <MapView
              bengkels={bengkels}
              center={center}
              zoom={zoom}
              showPopup
              isSatellite={isSatellite}
              userLocation={userLocation}
              routeDestination={routeDestination}
              onRouteClick={handleRouteClick}
              onMapClick={handleMapClick}
              onMapReady={onMapReady}
              onMarkerClick={onMarkerClick}
            />
          </div>

          {/* Floating Filter Panel */}
          <div className="absolute top-4 left-4 z-[1000]">
            <Card glass blur="lg" padding={false} className="p-2 flex items-center gap-1">
              <button
                onClick={() => setIsSatellite(false)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  !isSatellite
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-700/50'
                }`}
              >
                Standar
              </button>
              <button
                onClick={() => setIsSatellite(true)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  isSatellite
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-700/50'
                }`}
              >
                Satelit
              </button>
            </Card>
          </div>

          {/* Legend */}
          <div className="absolute bottom-4 left-4 z-[1000]">
            <Card glass blur="md" padding={false} className="px-3 py-2.5 flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-blue-500" />
                <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">Resmi</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">Umum</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-violet-500" />
                <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">Spesialis</span>
              </div>
            </Card>
          </div>

          {/* Action Buttons */}
          <div className="absolute bottom-4 right-4 z-[1000] flex flex-col gap-2">
            <button className="w-9 h-9 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md rounded-xl shadow-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 transition-all">
              <Maximize2 className="h-4 w-4" />
            </button>
            <button className="w-9 h-9 bg-blue-600 backdrop-blur-md rounded-xl shadow-lg flex items-center justify-center text-white hover:bg-blue-700 transition-all">
              <Navigation className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
